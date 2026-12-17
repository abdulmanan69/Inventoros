<?php

declare(strict_types=1);

namespace Plugins\Dispatch;

use App\Domains\Organizations\Support\OrganizationCalendar;
use App\Domains\Platform\Exceptions\BusinessRuleException;
use App\Domains\Sales\Enums\OrderStatus;
use App\Domains\Sales\Models\Order;
use App\Domains\Sales\Models\OrderPayment;
use App\Domains\Sales\Services\OrderPaymentService;
use App\Domains\Sales\Services\OrderService;
use App\Domains\Sales\Services\ReturnOrderService;
use App\Services\WarehouseAccessService;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

/**
 * Dispatch endpoints. Everything is scoped to the organization the signed-in
 * user is working in. A rider (dispatch.deliver without dispatch.manage) only
 * reaches the runs assigned to the rider record linked to their user.
 *
 * Orders and payments never change here directly: a stop moves its order
 * through OrderService and records cash through OrderPaymentService, so the
 * status rules, approvals, notifications and the Accounts postings behave
 * exactly as they do on the order screen.
 */
final class Controller
{
    /** Order statuses that can still go out on a run. */
    private const DELIVERABLE = ['pending', 'processing', 'shipped'];

    private const RESULTS = ['delivered', 'failed', 'returned'];

    /** How a customer can pay at the door. Only cash comes back with the rider. */
    private const METHODS = ['cash' => 'Cash', 'bank_transfer' => 'Bank transfer', 'cheque' => 'Cheque'];

    public function __construct(
        private readonly OrderService $orders,
        private readonly OrderPaymentService $payments,
        private readonly WarehouseAccessService $access,
    ) {}

    // ---------------------------------------------------------------- reads

    public function boot(Request $request): JsonResponse
    {
        $user = $request->user();
        $organizationId = (int) $user->organization_id;
        $manage = $user->hasPermission('dispatch.manage');

        return response()->json([
            'can' => ['manage' => $manage, 'deliver' => $manage || $user->hasPermission('dispatch.deliver')],
            // A rider sees their own record and balance, not the others'.
            'riders' => $this->riders($organizationId, $manage ? null : $this->ownRiderIds($user)),
            'accounts' => $this->booksOn(),
            'vehicles' => $this->vehicles($organizationId),
            'users' => $manage
                // Members, not only the accounts whose home is this organization.
                ? DB::table('users')->join('organization_user', 'organization_user.user_id', '=', 'users.id')
                    ->where('organization_user.organization_id', $organizationId)
                    ->orderBy('users.name')->get(['users.id', 'users.name'])
                : [],
            'today' => OrganizationCalendar::todayOf($organizationId)->toDateString(),
        ]);
    }

    public function runs(Request $request): JsonResponse
    {
        $user = $request->user();
        $organizationId = (int) $user->organization_id;
        $status = (string) $request->query('status', 'active');

        $query = DB::table('dsp_runs')->where('organization_id', $organizationId);
        if (! $user->hasPermission('dispatch.manage')) {
            $query->whereIn('rider_id', $this->ownRiderIds($user))->where('status', '!=', 'cancelled');
        }
        match ($status) {
            'active' => $query->whereIn('status', ['open', 'out']),
            'settled' => $query->where('status', 'settled'),
            default => null,
        };

        $runs = $query->orderByDesc('date')->orderByDesc('id')->limit(200)->get();

        return response()->json([
            'runs' => $this->summaries($organizationId, $runs),
            'summary' => $this->today($user, $organizationId),
        ]);
    }

    /**
     * What is on the road right now: for a rider their own runs, for a
     * planner everyone's.
     *
     * @return array<string, mixed>
     */
    private function today(mixed $user, int $organizationId): array
    {
        $manage = $user->hasPermission('dispatch.manage');
        $own = $manage ? null : $this->ownRiderIds($user);

        $out = DB::table('dsp_runs')->where('organization_id', $organizationId)->where('status', 'out')
            ->when($own !== null, fn ($q) => $q->whereIn('rider_id', $own))->pluck('id');
        $stops = DB::table('dsp_stops')->whereIn('run_id', $out)->get(['status', 'collected', 'method']);
        $balance = (float) DB::table('dsp_rider_entries')->where('organization_id', $organizationId)
            ->when($own !== null, fn ($q) => $q->whereIn('rider_id', $own))->sum('amount');

        return [
            'runs_out' => $out->count(),
            'stops_left' => $stops->where('status', 'pending')->count(),
            'stops_done' => $stops->where('status', '!=', 'pending')->count(),
            // Cash collected on runs that are not settled yet.
            'cash_in_hand' => number_format((float) $stops->where('method', 'cash')->sum(fn ($stop) => (float) $stop->collected), 2, '.', ''),
            // Positive: owed to the company by the rider(s).
            'balance' => number_format($balance, 2, '.', ''),
        ];
    }

    /** The signature drawn at one stop. Kept out of the run so the list stays light. */
    public function signature(Request $request, int $id): JsonResponse
    {
        $user = $request->user();
        $organizationId = (int) $user->organization_id;

        return $this->guard(function () use ($user, $organizationId, $id) {
            $stop = $this->own('dsp_stops', $organizationId, $id);
            $this->authorizeRun($user, $this->own('dsp_runs', $organizationId, (int) $stop->run_id));

            return ['signature' => $stop->signature];
        });
    }

    /** Save, change or clear the delivery note of a customer. */
    public function customerNote(Request $request, int $id): JsonResponse
    {
        $user = $request->user();
        $organizationId = (int) $user->organization_id;
        $data = $request->validate(['note' => 'nullable|string|max:500']);

        return $this->guard(function () use ($user, $organizationId, $data, $id) {
            abort_unless(DB::table('customers')->where('organization_id', $organizationId)->where('id', $id)->exists(), 404);

            // A rider may write about the customers on their own runs only.
            if (! $user->hasPermission('dispatch.manage')) {
                abort_unless($user->hasPermission('dispatch.deliver') && DB::table('dsp_stops')
                    ->join('dsp_runs', 'dsp_runs.id', '=', 'dsp_stops.run_id')
                    ->join('orders', 'orders.id', '=', 'dsp_stops.order_id')
                    ->where('dsp_stops.organization_id', $organizationId)
                    ->whereIn('dsp_runs.rider_id', $this->ownRiderIds($user))
                    ->whereIn('dsp_runs.status', ['open', 'out'])
                    ->where('orders.customer_id', $id)
                    ->exists(), 403);
            }

            $note = trim((string) ($data['note'] ?? ''));
            $where = ['organization_id' => $organizationId, 'customer_id' => $id];
            if ($note === '') {
                DB::table('dsp_customer_notes')->where($where)->delete();
            } elseif (DB::table('dsp_customer_notes')->where($where)->exists()) {
                DB::table('dsp_customer_notes')->where($where)->update(['note' => $note, 'updated_by' => $user->id, 'updated_at' => now()]);
            } else {
                DB::table('dsp_customer_notes')->insert($where + ['note' => $note, 'updated_by' => $user->id, 'created_at' => now(), 'updated_at' => now()]);
            }

            return ['note' => $note !== '' ? $note : null];
        });
    }

    public function run(Request $request, int $id): JsonResponse
    {
        return $this->guard(fn () => $this->detail($request, $id));
    }

    /** Orders that can be put on a run. */
    public function available(Request $request): JsonResponse
    {
        $user = $request->user();
        $organizationId = (int) $user->organization_id;
        $search = trim((string) $request->query('q', ''));

        $query = Order::withoutGlobalScopes()
            ->where('organization_id', $organizationId)
            ->whereIn('status', self::DELIVERABLE)
            ->where('source', '!=', 'counter')
            ->whereNotIn('approval_status', ['pending', 'rejected'])
            ->whereNotIn('id', $this->busyOrderIds($organizationId));

        $warehouses = $this->access->accessibleWarehouseIds($user);
        if ($warehouses !== null) {
            $query->where(fn ($q) => $q->whereIn('warehouse_id', $warehouses)->orWhereNull('warehouse_id'));
        }
        if ($search !== '') {
            $like = '%'.str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], mb_strtolower($search)).'%';
            $query->where(fn ($q) => $q->whereRaw('LOWER(order_number) LIKE ?', [$like])
                ->orWhereRaw('LOWER(customer_name) LIKE ?', [$like]));
        }

        $orders = $query->with('customer')->withCount('items')->orderBy('order_date')->orderBy('id')->limit(200)->get();

        return response()->json(['orders' => $orders->map(fn (Order $order) => $this->orderRow($order))->values()]);
    }

    // ------------------------------------------------- riders and vehicles

    public function saveRider(Request $request, ?int $id = null): JsonResponse
    {
        $organizationId = (int) $request->user()->organization_id;
        $data = $request->validate([
            'name' => 'required|string|max:120',
            'phone' => 'nullable|string|max:40',
            'user_id' => ['nullable', 'integer', Rule::exists('organization_user', 'user_id')->where('organization_id', $organizationId)],
            'is_active' => 'sometimes|boolean',
        ]);

        return $this->guard(function () use ($organizationId, $data, $id) {
            $values = [
                'name' => trim($data['name']),
                'phone' => $data['phone'] ?? null,
                'user_id' => $data['user_id'] ?? null,
                'is_active' => $data['is_active'] ?? true,
                'updated_at' => now(),
            ];

            if ($values['user_id'] !== null) {
                $taken = DB::table('dsp_riders')->where('organization_id', $organizationId)
                    ->where('user_id', $values['user_id'])->when($id, fn ($q) => $q->where('id', '!=', $id))->exists();
                if ($taken) {
                    throw ValidationException::withMessages(['user_id' => 'That user is already linked to another rider.']);
                }
            }

            if ($id === null) {
                DB::table('dsp_riders')->insert($values + ['organization_id' => $organizationId, 'created_at' => now()]);
            } else {
                $this->own('dsp_riders', $organizationId, $id);
                if (! $values['is_active'] && $this->hasLiveRun($organizationId, 'rider_id', $id)) {
                    throw ValidationException::withMessages(['is_active' => 'This rider has a run that is not settled yet. Settle or cancel it first.']);
                }
                DB::table('dsp_riders')->where('id', $id)->update($values);
            }

            return ['riders' => $this->riders($organizationId)];
        });
    }

    public function saveVehicle(Request $request, ?int $id = null): JsonResponse
    {
        $organizationId = (int) $request->user()->organization_id;
        $data = $request->validate([
            'name' => 'required|string|max:120',
            'plate' => 'nullable|string|max:40',
            'is_active' => 'sometimes|boolean',
        ]);

        return $this->guard(function () use ($organizationId, $data, $id) {
            $values = [
                'name' => trim($data['name']),
                'plate' => $data['plate'] ?? null,
                'is_active' => $data['is_active'] ?? true,
                'updated_at' => now(),
            ];

            if ($id === null) {
                DB::table('dsp_vehicles')->insert($values + ['organization_id' => $organizationId, 'created_at' => now()]);
            } else {
                $this->own('dsp_vehicles', $organizationId, $id);
                DB::table('dsp_vehicles')->where('id', $id)->update($values);
            }

            return ['vehicles' => $this->vehicles($organizationId)];
        });
    }

    // ----------------------------------------------------------------- runs

    public function storeRun(Request $request): JsonResponse
    {
        $user = $request->user();
        $organizationId = (int) $user->organization_id;
        $data = $request->validate([
            'date' => 'required|date',
            'rider_id' => 'required|integer',
            'vehicle_id' => 'nullable|integer',
            'notes' => 'nullable|string|max:500',
            'order_ids' => 'required|array|min:1|max:200',
            'order_ids.*' => 'integer|distinct',
        ]);

        return $this->guard(function () use ($request, $user, $organizationId, $data) {
            $rider = $this->own('dsp_riders', $organizationId, (int) $data['rider_id']);
            if (! $rider->is_active) {
                throw ValidationException::withMessages(['rider_id' => 'That rider is not active.']);
            }
            if (! empty($data['vehicle_id'])) {
                $vehicle = $this->own('dsp_vehicles', $organizationId, (int) $data['vehicle_id']);
                if (! $vehicle->is_active) {
                    throw ValidationException::withMessages(['vehicle_id' => 'That vehicle is not active.']);
                }
            }

            $runId = DB::transaction(function () use ($user, $organizationId, $data) {
                $runId = $this->insertRun($organizationId, [
                    'date' => $data['date'],
                    'rider_id' => (int) $data['rider_id'],
                    'vehicle_id' => $data['vehicle_id'] ?? null,
                    'notes' => $data['notes'] ?? null,
                    'status' => 'open',
                    'created_by' => $user->id,
                ]);
                $this->addStops($user, $organizationId, $runId, $data['order_ids']);

                return $runId;
            });

            return $this->detail($request, $runId);
        });
    }

    public function addOrders(Request $request, int $id): JsonResponse
    {
        $user = $request->user();
        $organizationId = (int) $user->organization_id;
        $data = $request->validate([
            'order_ids' => 'required|array|min:1|max:200',
            'order_ids.*' => 'integer|distinct',
        ]);

        return $this->guard(function () use ($request, $user, $organizationId, $data, $id) {
            DB::transaction(function () use ($user, $organizationId, $data, $id) {
                $run = $this->lockRun($organizationId, $id);
                $this->must($run->status === 'open', 'Orders can only be added before the run goes out.');
                $this->addStops($user, $organizationId, $id, $data['order_ids']);
            });

            return $this->detail($request, $id);
        });
    }

    public function removeStop(Request $request, int $id): JsonResponse
    {
        $organizationId = (int) $request->user()->organization_id;

        return $this->guard(function () use ($request, $organizationId, $id) {
            $runId = DB::transaction(function () use ($organizationId, $id) {
                $stop = $this->own('dsp_stops', $organizationId, $id);
                $run = $this->lockRun($organizationId, (int) $stop->run_id);
                $this->must($run->status === 'open', 'An order can only be taken off before the run goes out.');
                DB::table('dsp_stops')->where('id', $id)->delete();

                return (int) $run->id;
            });

            return $this->detail($request, $runId);
        });
    }

    /** The van leaves: every order on the run is marked shipped. */
    public function dispatch(Request $request, int $id): JsonResponse
    {
        $organizationId = (int) $request->user()->organization_id;

        return $this->guard(function () use ($request, $organizationId, $id) {
            DB::transaction(function () use ($request, $organizationId, $id) {
                $run = $this->lockRun($organizationId, $id);
                $this->must($run->status === 'open', 'This run has already gone out.');

                $orderIds = DB::table('dsp_stops')->where('run_id', $id)->pluck('order_id');
                $this->must($orderIds->isNotEmpty(), 'Add at least one order before sending the run out.');

                $orders = Order::withoutGlobalScopes()->where('organization_id', $organizationId)->whereIn('id', $orderIds)->get();
                foreach ($orders as $order) {
                    $status = $this->statusOf($order);
                    if (! in_array($status, self::DELIVERABLE, true)) {
                        throw ValidationException::withMessages([
                            'run' => "Order {$order->order_number} is {$status} and cannot go out. Take it off the run first.",
                        ]);
                    }
                    if ($status !== 'shipped') {
                        try {
                            $this->orders->transitionStatus($order, OrderStatus::SHIPPED);
                        } catch (BusinessRuleException $e) {
                            throw ValidationException::withMessages(['run' => "Order {$order->order_number}: {$e->getMessage()}"]);
                        }
                    }
                }

                DB::table('dsp_runs')->where('id', $id)->update([
                    'status' => 'out', 'dispatched_at' => now(), 'updated_at' => now(),
                ]);

                Notify::rider($organizationId, (int) $run->rider_id, 'dispatch_run_out', "Run {$run->number} is yours",
                    $this->runWords($organizationId, $run, $orders->fresh()).' Sent out by '.$request->user()->name.'.', $id, (int) $request->user()->id);
            });

            return $this->detail($request, $id);
        });
    }

    public function cancelRun(Request $request, int $id): JsonResponse
    {
        $organizationId = (int) $request->user()->organization_id;

        return $this->guard(function () use ($request, $organizationId, $id) {
            DB::transaction(function () use ($organizationId, $id) {
                $run = $this->lockRun($organizationId, $id);
                $this->must($run->status === 'open', 'Only a run that has not gone out can be cancelled.');
                DB::table('dsp_stops')->where('run_id', $id)->delete();
                DB::table('dsp_runs')->where('id', $id)->update(['status' => 'cancelled', 'updated_at' => now()]);
            });

            return $this->detail($request, $id);
        });
    }

    /**
     * The run was sent out by mistake. While no stop is marked it goes back
     * to loading, where orders can be changed or the run cancelled. The
     * orders stay marked shipped; they can still go out on a run.
     */
    public function recall(Request $request, int $id): JsonResponse
    {
        $organizationId = (int) $request->user()->organization_id;

        return $this->guard(function () use ($request, $organizationId, $id) {
            DB::transaction(function () use ($request, $organizationId, $id) {
                $run = $this->lockRun($organizationId, $id);
                $this->must($run->status === 'out', 'Only a run that is out can be called back.');
                $this->must(! DB::table('dsp_stops')->where('run_id', $id)->where('status', '!=', 'pending')->exists(),
                    'A stop is already marked, so the run cannot be called back. Mark the other stops not delivered and settle it.');

                DB::table('dsp_runs')->where('id', $id)->update(['status' => 'open', 'dispatched_at' => null, 'updated_at' => now()]);

                Notify::rider($organizationId, (int) $run->rider_id, 'dispatch_run_recalled', "Run {$run->number} was called back",
                    'Called back by '.$request->user()->name.' before any stop was marked. Do not leave with it: the office is changing the run and will send it out again. If the goods are already loaded, keep them at the warehouse.',
                    $id, (int) $request->user()->id, 'high');
            });

            return $this->detail($request, $id);
        });
    }

    /**
     * Another rider takes over a run that is out (the rider fell ill, the
     * van broke down). With no stop marked yet the run simply changes rider.
     * Otherwise the first rider keeps the run with the stops already done,
     * to settle their cash, and the stops still to deliver move to a new run
     * for the second rider.
     */
    public function handover(Request $request, int $id): JsonResponse
    {
        $user = $request->user();
        $organizationId = (int) $user->organization_id;
        $data = $request->validate([
            'rider_id' => 'required|integer',
            'vehicle_id' => 'nullable|integer',
        ]);

        return $this->guard(function () use ($request, $user, $organizationId, $data, $id) {
            $moved = DB::transaction(function () use ($user, $organizationId, $data, $id) {
                $run = $this->lockRun($organizationId, $id);
                $this->must($run->status === 'out', 'Only a run that is out can be handed over.');
                $this->must((int) $data['rider_id'] !== (int) $run->rider_id, 'That rider already has this run.');

                $rider = $this->own('dsp_riders', $organizationId, (int) $data['rider_id']);
                $this->must((bool) $rider->is_active, 'That rider is not active.');
                $vehicleId = $run->vehicle_id;
                if (! empty($data['vehicle_id'])) {
                    $vehicle = $this->own('dsp_vehicles', $organizationId, (int) $data['vehicle_id']);
                    $this->must((bool) $vehicle->is_active, 'That vehicle is not active.');
                    $vehicleId = (int) $vehicle->id;
                }

                $pending = DB::table('dsp_stops')->where('run_id', $id)->where('status', 'pending')->orderBy('position')->pluck('id');
                $this->must($pending->isNotEmpty(), 'Every stop is already marked. Settle the run.');
                $from = (string) DB::table('dsp_riders')->where('id', $run->rider_id)->value('name');
                $done = DB::table('dsp_stops')->where('run_id', $id)->where('status', '!=', 'pending')->exists();

                if (! $done) {
                    DB::table('dsp_runs')->where('id', $id)->update([
                        'rider_id' => (int) $rider->id,
                        'vehicle_id' => $vehicleId,
                        'notes' => mb_substr(trim(($run->notes ? $run->notes.' | ' : '')."Taken over from {$from}"), 0, 500),
                        'updated_at' => now(),
                    ]);
                    Notify::rider($organizationId, (int) $rider->id, 'dispatch_run_out', "Run {$run->number} is yours",
                        "Taken over from {$from} by {$user->name}. ".$this->runWords($organizationId, $run, $this->ordersOfStops($organizationId, $pending))
                        ." Collect the goods from {$from} or the warehouse before you leave.", $id, (int) $user->id, 'high');
                    Notify::rider($organizationId, (int) $run->rider_id, 'dispatch_run_handed_over', "Run {$run->number} went to {$rider->name}",
                        "{$user->name} gave all {$pending->count()} stop(s) to {$rider->name}. You no longer deliver this run: hand the goods over to {$rider->name}. You had marked no stop, so there is no cash to hand in.",
                        $id, (int) $user->id, 'high');

                    return null;
                }

                $newId = $this->insertRun($organizationId, [
                    'date' => $run->date,
                    'rider_id' => (int) $rider->id,
                    'vehicle_id' => $vehicleId,
                    'notes' => "Taken over from {$run->number} ({$from})",
                    'status' => 'out',
                    'created_by' => $user->id,
                    'dispatched_at' => now(),
                    'taken_from' => $id,
                ]);
                DB::table('dsp_stops')->whereIn('id', $pending)->update(['run_id' => $newId, 'updated_at' => now()]);
                $newNumber = (string) DB::table('dsp_runs')->where('id', $newId)->value('number');
                Notify::rider($organizationId, (int) $rider->id, 'dispatch_run_out', "Run {$newNumber} is yours",
                    "Taken over from {$from} ({$run->number}) by {$user->name}. ".$this->runWords($organizationId, $run, $this->ordersOfStops($organizationId, $pending))
                    ." Collect the goods from {$from} before you leave.", $newId, (int) $user->id, 'high');
                $cashSoFar = number_format((float) DB::table('dsp_stops')->where('run_id', $id)->where('method', 'cash')->sum('collected'), 2);
                Notify::rider($organizationId, (int) $run->rider_id, 'dispatch_run_handed_over', "{$pending->count()} stop(s) of {$run->number} went to {$rider->name}",
                    "{$user->name} moved the stops you had not delivered yet to {$rider->name} ({$newNumber}). Hand those goods over. "
                    ."You keep {$run->number} with the stops you already marked: bring its cash ({$cashSoFar}) to the office to settle.",
                    $id, (int) $user->id, 'high');

                return ['id' => $newId, 'number' => (string) DB::table('dsp_runs')->where('id', $newId)->value('number'),
                    'rider' => $rider->name, 'stops' => $pending->count()];
            });

            return $this->detail($request, $id) + ['moved' => $moved];
        });
    }

    /** What happened at one stop. */
    public function result(Request $request, int $id): JsonResponse
    {
        $user = $request->user();
        $organizationId = (int) $user->organization_id;
        $data = $request->validate([
            'status' => ['required', Rule::in(self::RESULTS)],
            'collected' => 'nullable|numeric|decimal:0,2|min:0|max:99999999',
            'method' => ['nullable', Rule::in(array_keys(self::METHODS))],
            'reference' => 'nullable|string|max:100',
            'note' => 'nullable|string|max:500',
            // Goods the customer did not take, when the rest was delivered.
            'refused' => 'nullable|array|max:200',
            'refused.*.order_item_id' => 'required|integer|distinct',
            'refused.*.quantity' => 'required|integer|min:0|max:1000000',
            // Proof of delivery.
            'received_by' => 'nullable|string|max:120',
            'lat' => 'nullable|numeric|between:-90,90',
            'lng' => 'nullable|numeric|between:-180,180',
            // Drawn on the phone: a PNG data URL, kept small.
            'signature' => ['nullable', 'string', 'max:150000', 'starts_with:data:image/png;base64,'],
        ]);

        return $this->guard(function () use ($request, $user, $organizationId, $data, $id) {
            $runId = DB::transaction(function () use ($user, $organizationId, $data, $id) {
                $stop = $this->own('dsp_stops', $organizationId, $id);
                $run = $this->lockRun($organizationId, (int) $stop->run_id);
                $this->authorizeRun($user, $run);
                $this->must($run->status === 'out', 'Stops can be marked only while the run is out.');

                $stop = DB::table('dsp_stops')->where('id', $id)->lockForUpdate()->first();
                $this->must($stop->status === 'pending', 'This stop is already marked.');

                $note = trim((string) ($data['note'] ?? ''));
                $collected = '0.00';
                $paymentId = null;
                $method = (string) ($data['method'] ?? 'cash');
                $refused = null;
                $returnId = null;

                if ($data['status'] === 'delivered') {
                    $order = Order::withoutGlobalScopes()->where('organization_id', $organizationId)->findOrFail($stop->order_id);
                    $collected = number_format((float) ($data['collected'] ?? 0), 2, '.', '');

                    if ((float) $collected > 0) {
                        $paymentId = $this->payments->record($order, $user,
                            $this->paymentData($run, $collected, $method, $data['reference'] ?? null))->id;
                    } else {
                        $method = 'cash';
                    }

                    try {
                        $this->orders->transitionStatus($order->fresh(), OrderStatus::DELIVERED);
                    } catch (BusinessRuleException $e) {
                        throw ValidationException::withMessages(['status' => $e->getMessage()]);
                    }

                    [$refused, $returnId] = $this->refuse($organizationId, $order, $run, $data['refused'] ?? [], $note);
                } elseif ($note === '') {
                    throw ValidationException::withMessages(['note' => 'Say why the order was not delivered.']);
                }

                DB::table('dsp_stops')->where('id', $id)->update([
                    'status' => $data['status'],
                    'collected' => $collected,
                    'method' => $method,
                    'payment_id' => $paymentId,
                    'refused' => $refused,
                    'return_id' => $returnId,
                    'received_by' => $data['status'] === 'delivered' ? (trim((string) ($data['received_by'] ?? '')) ?: null) : null,
                    'signature' => $data['status'] === 'delivered' ? ($data['signature'] ?? null) : null,
                    'lat' => isset($data['lat'], $data['lng']) ? round((float) $data['lat'], 7) : null,
                    'lng' => isset($data['lat'], $data['lng']) ? round((float) $data['lng'], 7) : null,
                    'note' => $note !== '' ? $note : null,
                    'done_by' => $user->id,
                    'done_at' => now(),
                    'updated_at' => now(),
                ]);

                // The office hears about what went wrong on the road.
                if ($data['status'] !== 'delivered' || $refused !== null) {
                    $about = Order::withoutGlobalScopes()->where('organization_id', $organizationId)->with('customer')->find($stop->order_id);
                    $label = trim(($about?->order_number ?? 'Order').' '.($about?->customer_name ? "({$about->customer_name})" : ''));
                    $riderName = (string) DB::table('dsp_riders')->where('id', $run->rider_id)->value('name');
                    $phone = $about?->customer?->phone;
                    $contact = $phone ? " Customer phone: {$phone}." : '';
                    if ($refused !== null) {
                        $value = (string) DB::table('return_orders')->where('id', $returnId)->value('refund_amount');
                        $returnNumber = (string) DB::table('return_orders')->where('id', $returnId)->value('return_number');
                        Notify::office($organizationId, 'dispatch_goods_refused', "Goods not taken: {$label}",
                            "{$riderName} ({$run->number}) delivered the rest but the customer did not take: {$refused}"
                            .' (worth '.number_format((float) $value, 2).').'.($note !== '' ? " Reason: {$note}." : '')
                            .' Collected at the door: '.number_format((float) $collected, 2).' by '.(self::METHODS[$method] ?? $method).'.'
                            ." Return {$returnNumber} is waiting: when the run is settled the goods go back into stock and their value comes off the customer's balance.{$contact}",
                            (int) $run->id, (int) $user->id, 'high');
                    } else {
                        $returned = $data['status'] === 'returned';
                        Notify::office($organizationId, 'dispatch_stop_failed', ($returned ? 'Returned' : 'Not delivered').": {$label}",
                            "{$riderName} ({$run->number}) could not deliver this order. Reason: {$note}."
                            .' Order total '.number_format((float) ($about?->total ?? 0), 2).', still to collect '.number_format((float) ($about?->balanceDue() ?? 0), 2).'.'
                            .($returned ? ' The goods are coming back to the warehouse.' : ' The goods are still with the rider.')
                            ." Call the customer and put the order on another run.{$contact}",
                            (int) $run->id, (int) $user->id, 'high');
                    }
                }

                return (int) $run->id;
            });

            return $this->detail($request, $runId);
        });
    }

    /**
     * Move a stop one place up or down the list, so the stops read in the
     * order the rider will drive them. A rider may sort their own run.
     */
    public function moveStop(Request $request, int $id): JsonResponse
    {
        $user = $request->user();
        $organizationId = (int) $user->organization_id;
        $data = $request->validate(['direction' => ['required', Rule::in(['up', 'down'])]]);

        return $this->guard(function () use ($request, $user, $organizationId, $data, $id) {
            $runId = DB::transaction(function () use ($user, $organizationId, $data, $id) {
                $stop = $this->own('dsp_stops', $organizationId, $id);
                $run = $this->lockRun($organizationId, (int) $stop->run_id);
                $this->authorizeRun($user, $run);
                $this->must(in_array($run->status, ['open', 'out'], true), 'The stops of a finished run cannot be moved.');

                $ids = DB::table('dsp_stops')->where('run_id', $run->id)->orderBy('position')->orderBy('id')
                    ->pluck('id')->map(fn ($value) => (int) $value)->all();
                $at = array_search($id, $ids, true);
                $to = $data['direction'] === 'up' ? $at - 1 : $at + 1;
                if ($at !== false && isset($ids[$to])) {
                    [$ids[$at], $ids[$to]] = [$ids[$to], $ids[$at]];
                    foreach ($ids as $index => $stopId) {
                        DB::table('dsp_stops')->where('id', $stopId)->update(['position' => $index + 1]);
                    }
                }

                return (int) $run->id;
            });

            return $this->detail($request, $runId);
        });
    }

    /** A stop marked failed or returned by mistake goes back to pending. */
    public function reopenStop(Request $request, int $id): JsonResponse
    {
        $organizationId = (int) $request->user()->organization_id;

        return $this->guard(function () use ($request, $organizationId, $id) {
            $runId = DB::transaction(function () use ($organizationId, $id) {
                $stop = $this->own('dsp_stops', $organizationId, $id);
                $run = $this->lockRun($organizationId, (int) $stop->run_id);
                $this->must($run->status === 'out', 'Stops can be changed only while the run is out.');
                $this->must(in_array($stop->status, ['failed', 'returned'], true),
                    'A delivered stop is final. Record a return for goods that come back.');
                $this->must(! in_array((int) $stop->order_id, $this->busyOrderIds($organizationId, $id), true),
                    'This order is already on another run.');

                DB::table('dsp_stops')->where('id', $id)->update([
                    'status' => 'pending', 'note' => null, 'done_by' => null, 'done_at' => null,
                    'lat' => null, 'lng' => null, 'updated_at' => now(),
                ]);

                return (int) $run->id;
            });

            return $this->detail($request, $runId);
        });
    }

    /** The rider is back: count the cash against what the stops say. */
    public function settle(Request $request, int $id): JsonResponse
    {
        $user = $request->user();
        $organizationId = (int) $user->organization_id;
        $data = $request->validate([
            'cash_handed' => 'required|numeric|decimal:0,2|min:0|max:99999999',
            'note' => 'nullable|string|max:500',
            // The goods customers did not take came back with the rider.
            'goods_back' => 'nullable|boolean',
        ]);

        return $this->guard(function () use ($request, $user, $organizationId, $data, $id) {
            DB::transaction(function () use ($user, $organizationId, $data, $id) {
                $run = $this->lockRun($organizationId, $id);
                $this->must($run->status === 'out', 'Only a run that is out can be settled.');
                $this->must(! DB::table('dsp_stops')->where('run_id', $id)->where('status', 'pending')->exists(),
                    'Mark every stop before settling the run.');

                // Bank transfers and cheques never pass through the rider's hands.
                $expected = (float) DB::table('dsp_stops')->where('run_id', $id)->where('method', 'cash')->sum('collected');
                $handed = (float) $data['cash_handed'];
                $note = trim((string) ($data['note'] ?? ''));
                if (abs($expected - $handed) >= 0.005 && $note === '') {
                    throw ValidationException::withMessages(['note' => 'The cash does not match. Add a note that explains the difference.']);
                }

                DB::table('dsp_runs')->where('id', $id)->update([
                    'status' => 'settled',
                    'cash_handed' => number_format($handed, 2, '.', ''),
                    'settle_note' => $note !== '' ? $note : null,
                    'settled_by' => $user->id,
                    'settled_at' => now(),
                    'updated_at' => now(),
                ]);

                // Cash short stays owed by the rider; cash over is owed to them.
                $difference = round($expected - $handed, 2);
                $this->addEntry($organizationId, (int) $run->rider_id, $id, $difference > 0 ? 'shortage' : 'excess',
                    $difference, $note !== '' ? $note : null, $user, "Dispatch {$run->number}");
                if (abs($difference) >= 0.005) {
                    $amount = number_format(abs($difference), 2);
                    Notify::rider($organizationId, (int) $run->rider_id, 'dispatch_cash_difference',
                        "Run {$run->number} settled: cash ".($difference > 0 ? "short by {$amount}" : "over by {$amount}"),
                        'The stops say you collected '.number_format($expected, 2).' in cash; you handed in '.number_format($handed, 2).". Settled by {$user->name}. "
                        .($difference > 0 ? "The {$amount} short is on your balance as money you owe the company." : "The {$amount} extra is on your balance as money the company owes you.")
                        .' Your balance is now '.number_format($this->balanceOf($organizationId, (int) $run->rider_id), 2).'.'
                        .($note !== '' ? " Note from the office: {$note}" : ''), $id, (int) $user->id, 'high');
                }

                // Back on the shelf, and off what the customer owes.
                if ($data['goods_back'] ?? true) {
                    RefusedGoods::receiveForRun($organizationId, $id, $user);
                }
            });

            return $this->detail($request, $id);
        });
    }

    /**
     * The cash on a delivered stop was typed wrong. Until the run is settled
     * the planner can correct it: the old order payment is voided and the
     * right amount recorded in its place.
     */
    public function correctStop(Request $request, int $id): JsonResponse
    {
        $user = $request->user();
        $organizationId = (int) $user->organization_id;
        $data = $request->validate([
            'collected' => 'required|numeric|decimal:0,2|min:0|max:99999999',
            'method' => ['nullable', Rule::in(array_keys(self::METHODS))],
            'reference' => 'nullable|string|max:100',
            'note' => 'required|string|max:500',
        ]);

        return $this->guard(function () use ($request, $user, $organizationId, $data, $id) {
            $runId = DB::transaction(function () use ($user, $organizationId, $data, $id) {
                $stop = $this->own('dsp_stops', $organizationId, $id);
                $run = $this->lockRun($organizationId, (int) $stop->run_id);
                $this->must($run->status === 'out', 'The cash can be corrected only until the run is settled.');

                $stop = DB::table('dsp_stops')->where('id', $id)->lockForUpdate()->first();
                $this->must($stop->status === 'delivered', 'Only a delivered stop has cash to correct.');

                $collected = number_format((float) $data['collected'], 2, '.', '');
                $method = (float) $collected > 0 ? (string) ($data['method'] ?? $stop->method ?? 'cash') : 'cash';
                $this->must(abs((float) $collected - (float) $stop->collected) >= 0.005 || $method !== (string) ($stop->method ?? 'cash'),
                    'That is the amount and the way of paying already recorded.');

                $order = Order::withoutGlobalScopes()->where('organization_id', $organizationId)->findOrFail($stop->order_id);
                $reason = "Cash corrected on {$run->number}: ".trim($data['note']);

                if ($stop->payment_id !== null) {
                    $payment = OrderPayment::withoutGlobalScopes()->whereKey($stop->payment_id)->first();
                    if ($payment !== null && ! $payment->isVoided()) {
                        $this->payments->void($payment, $user, $reason);
                    }
                }

                $paymentId = null;
                if ((float) $collected > 0) {
                    $payment = $this->paymentData($run, $collected, $method, $data['reference'] ?? null);
                    $payment['notes'] .= ' (corrected)';
                    $paymentId = $this->payments->record($order->fresh(), $user, $payment)->id;
                }

                $was = number_format((float) $stop->collected, 2, '.', '');
                DB::table('dsp_stops')->where('id', $id)->update([
                    'collected' => $collected,
                    'method' => $method,
                    'payment_id' => $paymentId,
                    'note' => mb_substr(trim(($stop->note ? $stop->note.' | ' : '')."Cash corrected from {$was}: ".trim($data['note'])), 0, 500),
                    'updated_at' => now(),
                ]);

                return (int) $run->id;
            });

            return $this->detail($request, $runId);
        });
    }

    /** A rider pays back what they owe, or is paid what they are owed. */
    public function riderPayment(Request $request, int $id): JsonResponse
    {
        $user = $request->user();
        $organizationId = (int) $user->organization_id;
        $data = $request->validate([
            'amount' => 'required|numeric|decimal:0,2|min:0.01|max:99999999',
            'note' => 'nullable|string|max:500',
        ]);

        return $this->guard(function () use ($user, $organizationId, $data, $id) {
            DB::transaction(function () use ($user, $organizationId, $data, $id) {
                $rider = DB::table('dsp_riders')->where('organization_id', $organizationId)->where('id', $id)->lockForUpdate()->first();
                abort_if($rider === null, 404);

                $balance = $this->balanceOf($organizationId, $id);
                $amount = round((float) $data['amount'], 2);
                $this->must(abs($balance) >= 0.005, 'This rider owes nothing and is owed nothing.');
                $this->must($amount <= abs($balance) + 0.004, 'That is more than the balance of '.number_format(abs($balance), 2, '.', '').'.');

                // A rider who owes pays in; a rider who is owed is paid out.
                $owes = $balance > 0;
                $this->addEntry($organizationId, $id, null, $owes ? 'repayment' : 'payout', $owes ? -$amount : $amount,
                    trim((string) ($data['note'] ?? '')) ?: null, $user, 'Dispatch rider '.$rider->name);
            });

            return ['riders' => $this->riders($organizationId), 'entries' => $this->entries($organizationId, $id)];
        });
    }

    public function riderEntries(Request $request, int $id): JsonResponse
    {
        $organizationId = (int) $request->user()->organization_id;

        return $this->guard(function () use ($organizationId, $id) {
            $this->own('dsp_riders', $organizationId, $id);

            return ['entries' => $this->entries($organizationId, $id)];
        });
    }

    // -------------------------------------------------------------- helpers

    /**
     * The order payment for money taken at the door.
     *
     * @return array{amount: string, method: string, reference: string, notes: string}
     */
    private function paymentData(object $run, string $amount, string $method, ?string $reference): array
    {
        $rider = (string) DB::table('dsp_riders')->where('id', $run->rider_id)->value('name');
        $reference = trim((string) $reference);

        return [
            'amount' => $amount,
            'method' => $method,
            'reference' => $method !== 'cash' && $reference !== '' ? "{$run->number} / {$reference}" : $run->number,
            'notes' => $method === 'cash'
                ? "Cash on delivery, rider {$rider}"
                : self::METHODS[$method]." at delivery, rider {$rider}",
        ];
    }

    /**
     * The customer took only part of the order. The goods not taken become a
     * pending return on the order, which the office receives so the stock
     * goes back on the shelf.
     *
     * @param  array<int, array{order_item_id: int|string, quantity: int|string}>  $lines
     * @return array{0: ?string, 1: ?int}  what was refused, in words, and the return's id
     */
    private function refuse(int $organizationId, Order $order, object $run, array $lines, string $note): array
    {
        $lines = array_values(array_filter($lines, fn ($line) => (int) $line['quantity'] > 0));
        if ($lines === []) {
            return [null, null];
        }

        $order->load('items');
        $items = [];
        $words = [];
        $refused = 0;
        foreach ($lines as $line) {
            $item = $order->items->firstWhere('id', (int) $line['order_item_id']);
            $this->must($item !== null, 'One of the goods marked as not taken is not on this order.');
            $quantity = (int) $line['quantity'];
            $this->must($quantity <= (int) $item->quantity, "Only {$item->quantity} x {$item->product_name} were on the order.");
            $items[] = ['order_item_id' => (int) $item->id, 'quantity' => $quantity, 'condition' => 'new', 'restock' => true];
            $words[] = "{$quantity} x {$item->product_name}";
            $refused += $quantity;
        }
        $this->must($refused < (int) $order->items->sum('quantity'), 'Nothing was taken. Mark the stop "Returned" instead.');

        try {
            // No acting user: a rider has no warehouse of their own, and the
            // office still approves and receives the return.
            $return = app(ReturnOrderService::class)->create($organizationId, null, [
                'order_id' => (int) $order->id,
                'type' => 'return',
                'reason' => mb_substr("Not taken at delivery ({$run->number})".($note !== '' ? ": {$note}" : ''), 0, 1000),
                'items' => $items,
            ]);
        } catch (ValidationException $e) {
            throw ValidationException::withMessages(['refused' => collect($e->errors())->flatten()->first() ?: 'The return could not be raised.']);
        }

        return [mb_substr(implode(', ', $words), 0, 1000), (int) $return->id];
    }

    /**
     * A run in words, for the rider's notification: how many stops, who they
     * are for and how much there is to collect.
     *
     * @param  Collection<int, Order>  $orders
     */
    private function runWords(int $organizationId, object $run, Collection $orders): string
    {
        $names = $orders->map(fn (Order $order) => $order->customer_name)->filter()->unique()->values();
        $toCollect = number_format((float) $orders->sum(fn (Order $order) => (float) $order->balanceDue()), 2);
        $vehicle = $run->vehicle_id ? DB::table('dsp_vehicles')->where('organization_id', $organizationId)->where('id', $run->vehicle_id)->first() : null;

        return $orders->count().' stop(s) for '.date('j M Y', strtotime((string) $run->date))
            .($vehicle ? ', vehicle '.trim($vehicle->name.' '.($vehicle->plate ?? '')) : '')
            .': '.$names->take(6)->implode(', ').($names->count() > 6 ? ' and '.($names->count() - 6).' more' : '')
            .". To collect in all: {$toCollect}. Open the run for addresses, phone numbers and what each customer owes.";
    }

    /**
     * @param  Collection<int, int>  $stopIds
     * @return Collection<int, Order>
     */
    private function ordersOfStops(int $organizationId, Collection $stopIds): Collection
    {
        return Order::withoutGlobalScopes()->where('organization_id', $organizationId)
            ->whereIn('id', DB::table('dsp_stops')->whereIn('id', $stopIds)->pluck('order_id'))->get();
    }

    private function booksOn(): bool
    {
        return class_exists(\Plugins\Accounts\Books::class, false)
            && Schema::hasTable('acc_vouchers')
            && DB::table('plugins')->where('slug', 'accounts')->where('is_active', true)->exists();
    }

    private function balanceOf(int $organizationId, int $riderId): float
    {
        return round((float) DB::table('dsp_rider_entries')->where('organization_id', $organizationId)
            ->where('rider_id', $riderId)->sum('amount'), 2);
    }

    /**
     * Put an amount on a rider's balance (positive: the rider owes it) and,
     * when the Accounts plugin is active, post it: owed cash moves between
     * Cash in hand and Employee advances.
     */
    private function addEntry(int $organizationId, int $riderId, ?int $runId, string $kind, float $amount, ?string $note, mixed $user, string $label): void
    {
        if (abs($amount) < 0.005) {
            return;
        }

        $entryId = (int) DB::table('dsp_rider_entries')->insertGetId([
            'organization_id' => $organizationId,
            'rider_id' => $riderId,
            'run_id' => $runId,
            'kind' => $kind,
            'amount' => number_format($amount, 2, '.', ''),
            'note' => $note,
            'created_by' => $user->id,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        if (! $this->booksOn()) {
            return;
        }

        try {
            $books = new \Plugins\Accounts\Books($organizationId);
            $due = $books->accountId('advances');
            $cash = $books->moneyAccount('cash');
            $value = abs($amount);
            $rider = (string) DB::table('dsp_riders')->where('id', $riderId)->value('name');
            $memo = match ($kind) {
                'shortage' => "Cash short, rider {$rider}",
                'excess' => "Cash over, rider {$rider}",
                'repayment' => "Paid back by rider {$rider}",
                default => "Paid to rider {$rider}",
            };
            $voucherId = $books->post([
                'type' => 'journal',
                'narration' => $memo.($note ? ": {$note}" : ''),
                'reference' => $label,
                'source_type' => 'dispatch_rider',
                'source_id' => $entryId,
                'lines' => $amount > 0
                    ? [$books::line($due, $value, 0, null, null, $memo), $books::line($cash, 0, $value, null, null, $memo)]
                    : [$books::line($cash, $value, 0, null, null, $memo), $books::line($due, 0, $value, null, null, $memo)],
            ], (int) $user->id);
            DB::table('dsp_rider_entries')->where('id', $entryId)->update(['voucher_id' => $voucherId]);
        } catch (\Throwable $e) {
            // The balance is kept either way; the books can be entered by hand.
            report($e);
        }
    }

    /** @return array<int, array<string, mixed>> */
    private function entries(int $organizationId, int $riderId): array
    {
        $runs = DB::table('dsp_runs')->where('organization_id', $organizationId)->pluck('number', 'id');

        return DB::table('dsp_rider_entries')->where('organization_id', $organizationId)->where('rider_id', $riderId)
            ->orderByDesc('id')->limit(200)->get()
            ->map(fn ($row) => [
                'id' => (int) $row->id,
                'date' => substr((string) $row->created_at, 0, 10),
                'kind' => $row->kind,
                'amount' => number_format((float) $row->amount, 2, '.', ''),
                'run' => $row->run_id ? $runs->get($row->run_id) : null,
                'note' => $row->note,
                'posted' => $row->voucher_id !== null,
            ])->all();
    }

    private function guard(callable $work): JsonResponse
    {
        try {
            return response()->json($work());
        } catch (ValidationException|HttpExceptionInterface $e) {
            throw $e;
        } catch (BusinessRuleException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }
    }

    private function must(bool $condition, string $message): void
    {
        if (! $condition) {
            throw ValidationException::withMessages(['run' => $message]);
        }
    }

    private function own(string $table, int $organizationId, int $id): object
    {
        $row = DB::table($table)->where('organization_id', $organizationId)->where('id', $id)->first();
        abort_if($row === null, 404);

        return $row;
    }

    private function lockRun(int $organizationId, int $id): object
    {
        $run = DB::table('dsp_runs')->where('organization_id', $organizationId)->where('id', $id)->lockForUpdate()->first();
        abort_if($run === null, 404);

        return $run;
    }

    /** @return array<int, int> */
    private function ownRiderIds(mixed $user): array
    {
        return DB::table('dsp_riders')->where('organization_id', (int) $user->organization_id)
            ->where('user_id', $user->id)->pluck('id')->map(fn ($id) => (int) $id)->all();
    }

    private function authorizeRun(mixed $user, object $run): void
    {
        if ($user->hasPermission('dispatch.manage')) {
            return;
        }
        abort_unless(
            $user->hasPermission('dispatch.deliver') && in_array((int) $run->rider_id, $this->ownRiderIds($user), true),
            403,
        );
    }

    private function hasLiveRun(int $organizationId, string $column, int $id): bool
    {
        return DB::table('dsp_runs')->where('organization_id', $organizationId)->where($column, $id)
            ->whereIn('status', ['open', 'out'])->exists();
    }

    private function statusOf(Order $order): string
    {
        return $order->status instanceof OrderStatus ? $order->status->value : (string) $order->status;
    }

    /**
     * Orders waiting on a run that is not finished: they cannot be put on a
     * second run. A failed or returned stop frees its order again.
     *
     * @return array<int, int>
     */
    private function busyOrderIds(int $organizationId, ?int $exceptStopId = null): array
    {
        return DB::table('dsp_stops')
            ->join('dsp_runs', 'dsp_runs.id', '=', 'dsp_stops.run_id')
            ->where('dsp_stops.organization_id', $organizationId)
            ->where('dsp_stops.status', 'pending')
            ->whereIn('dsp_runs.status', ['open', 'out'])
            ->when($exceptStopId, fn ($q) => $q->where('dsp_stops.id', '!=', $exceptStopId))
            ->pluck('dsp_stops.order_id')->map(fn ($id) => (int) $id)->all();
    }

    /** @param  array<string, mixed>  $values */
    private function insertRun(int $organizationId, array $values): int
    {
        // Two planners saving at once get the same next number; the unique
        // index refuses one of them, which then takes the number after.
        for ($attempt = 0; ; $attempt++) {
            $seq = (int) DB::table('dsp_runs')->where('organization_id', $organizationId)->max('seq') + 1;
            try {
                return (int) DB::transaction(fn () => DB::table('dsp_runs')->insertGetId($values + [
                    'organization_id' => $organizationId,
                    'seq' => $seq,
                    'number' => 'DR-'.str_pad((string) $seq, 5, '0', STR_PAD_LEFT),
                    'created_at' => now(),
                    'updated_at' => now(),
                ]));
            } catch (QueryException $e) {
                if ($attempt >= 4) {
                    throw $e;
                }
            }
        }
    }

    /** @param  array<int, int|string>  $orderIds */
    private function addStops(mixed $user, int $organizationId, int $runId, array $orderIds): void
    {
        $orderIds = array_values(array_unique(array_map('intval', $orderIds)));
        $warehouses = $this->access->accessibleWarehouseIds($user);
        $busy = $this->busyOrderIds($organizationId);
        $onRun = DB::table('dsp_stops')->where('run_id', $runId)->pluck('order_id')->map(fn ($id) => (int) $id)->all();
        $position = (int) DB::table('dsp_stops')->where('run_id', $runId)->max('position');

        $orders = Order::withoutGlobalScopes()->where('organization_id', $organizationId)->whereIn('id', $orderIds)->get()->keyBy('id');

        foreach ($orderIds as $orderId) {
            $order = $orders->get($orderId);
            if ($order === null) {
                throw ValidationException::withMessages(['order_ids' => 'One of the orders was not found.']);
            }
            $status = $this->statusOf($order);
            $approval = is_object($order->approval_status) ? $order->approval_status->value : (string) $order->approval_status;
            $reason = match (true) {
                in_array($orderId, $onRun, true) => 'is already on this run',
                in_array($orderId, $busy, true) => 'is already on another run',
                ! in_array($status, self::DELIVERABLE, true) => "is {$status}",
                $order->source === 'counter' => 'was sold at the counter',
                in_array($approval, ['pending', 'rejected'], true) => 'is not approved',
                $warehouses !== null && $order->warehouse_id !== null && ! in_array((int) $order->warehouse_id, $warehouses, true) => 'belongs to a warehouse you cannot access',
                default => null,
            };
            if ($reason !== null) {
                throw ValidationException::withMessages(['order_ids' => "Order {$order->order_number} {$reason}."]);
            }

            DB::table('dsp_stops')->insert([
                'organization_id' => $organizationId,
                'run_id' => $runId,
                'order_id' => $orderId,
                'position' => ++$position,
                'status' => 'pending',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }

    /** @param  array<int, int>|null  $only  Rider ids to keep; null keeps all. */
    private function riders(int $organizationId, ?array $only = null): Collection
    {
        // Positive: the rider owes the company. Negative: the rider is owed.
        $balances = DB::table('dsp_rider_entries')->where('organization_id', $organizationId)
            ->groupBy('rider_id')->selectRaw('rider_id, SUM(amount) as balance')->pluck('balance', 'rider_id');

        return DB::table('dsp_riders')->where('organization_id', $organizationId)->orderBy('name')
            ->when($only !== null, fn ($q) => $q->whereIn('id', $only))
            ->get(['id', 'name', 'phone', 'user_id', 'is_active'])
            ->map(fn ($row) => ['id' => (int) $row->id, 'name' => $row->name, 'phone' => $row->phone,
                'user_id' => $row->user_id !== null ? (int) $row->user_id : null, 'is_active' => (bool) $row->is_active,
                'balance' => number_format((float) ($balances[$row->id] ?? 0), 2, '.', '')]);
    }

    private function vehicles(int $organizationId): Collection
    {
        return DB::table('dsp_vehicles')->where('organization_id', $organizationId)->orderBy('name')
            ->get(['id', 'name', 'plate', 'is_active'])
            ->map(fn ($row) => ['id' => (int) $row->id, 'name' => $row->name, 'plate' => $row->plate, 'is_active' => (bool) $row->is_active]);
    }

    /** @return array<string, mixed> */
    private function orderRow(Order $order): array
    {
        $customer = $order->customer;
        $address = trim((string) ($order->customer_address ?: implode(', ', array_filter([
            $customer?->shipping_address ?: $customer?->billing_address,
            $customer?->shipping_city ?: $customer?->billing_city,
        ]))));

        return [
            'id' => (int) $order->id,
            'number' => $order->order_number,
            'customer' => $order->customer_name ?: $customer?->name,
            'phone' => $customer?->phone,
            'address' => $address !== '' ? $address : null,
            'status' => $this->statusOf($order),
            'date' => optional($order->order_date)->toDateString(),
            'total' => (string) $order->total,
            'due' => $order->balanceDue(),
            'items_count' => (int) ($order->items_count ?? 0),
        ];
    }

    /** @return array<int, array<string, mixed>> */
    private function summaries(int $organizationId, Collection $runs): array
    {
        if ($runs->isEmpty()) {
            return [];
        }

        $riders = DB::table('dsp_riders')->where('organization_id', $organizationId)->pluck('name', 'id');
        $vehicles = DB::table('dsp_vehicles')->where('organization_id', $organizationId)->get(['id', 'name', 'plate'])->keyBy('id');
        $stops = DB::table('dsp_stops')->whereIn('run_id', $runs->pluck('id'))->get(['run_id', 'status', 'collected', 'method'])->groupBy('run_id');

        return $runs->map(function ($run) use ($riders, $vehicles, $stops) {
            $own = $stops->get($run->id, collect());
            $vehicle = $run->vehicle_id ? $vehicles->get($run->vehicle_id) : null;
            $collected = (float) $own->sum(fn ($stop) => (float) $stop->collected);
            // What the rider must hand in: bank transfers and cheques are not cash.
            $cash = (float) $own->where('method', 'cash')->sum(fn ($stop) => (float) $stop->collected);

            return [
                'id' => (int) $run->id,
                'number' => $run->number,
                'date' => substr((string) $run->date, 0, 10),
                'status' => $run->status,
                'rider_id' => (int) $run->rider_id,
                'rider' => $riders->get($run->rider_id),
                'vehicle_id' => $run->vehicle_id !== null ? (int) $run->vehicle_id : null,
                'vehicle' => $vehicle ? trim($vehicle->name.' '.($vehicle->plate ? "({$vehicle->plate})" : '')) : null,
                'notes' => $run->notes,
                'stops' => $own->count(),
                'pending' => $own->where('status', 'pending')->count(),
                'delivered' => $own->where('status', 'delivered')->count(),
                'failed' => $own->where('status', 'failed')->count(),
                'returned' => $own->where('status', 'returned')->count(),
                'collected' => number_format($collected, 2, '.', ''),
                'cash' => number_format($cash, 2, '.', ''),
                'cash_handed' => $run->cash_handed !== null ? number_format((float) $run->cash_handed, 2, '.', '') : null,
                'difference' => $run->cash_handed !== null ? number_format((float) $run->cash_handed - $cash, 2, '.', '') : null,
                'settle_note' => $run->settle_note,
                'dispatched_at' => $run->dispatched_at,
                'settled_at' => $run->settled_at,
            ];
        })->values()->all();
    }

    /** @return array<string, mixed> */
    private function detail(Request $request, int $id): array
    {
        $user = $request->user();
        $organizationId = (int) $user->organization_id;
        $run = $this->own('dsp_runs', $organizationId, $id);
        $this->authorizeRun($user, $run);

        // Without the signature images: they are read one at a time.
        $stops = DB::table('dsp_stops')->where('run_id', $id)->orderBy('position')->orderBy('id')->get([
            'id', 'order_id', 'status', 'collected', 'method', 'refused', 'return_id', 'received_by', 'lat', 'lng', 'note', 'done_at',
            DB::raw('CASE WHEN signature IS NULL THEN 0 ELSE 1 END AS signed'),
        ]);
        $returns = DB::table('return_orders')->where('organization_id', $organizationId)
            ->whereIn('id', $stops->pluck('return_id')->filter()->values())->get(['id', 'return_number', 'status', 'refund_amount'])->keyBy('id');
        $orders = Order::withoutGlobalScopes()->where('organization_id', $organizationId)
            ->whereIn('id', $stops->pluck('order_id'))->with(['customer', 'items'])->get()->keyBy('id');
        $notes = DB::table('dsp_customer_notes')->where('organization_id', $organizationId)
            ->whereIn('customer_id', $orders->pluck('customer_id')->filter()->unique()->values())->pluck('note', 'customer_id');

        $manage = $user->hasPermission('dispatch.manage');
        $rows = $stops->map(function ($stop) use ($orders, $manage, $notes, $returns) {
            $order = $orders->get($stop->order_id);
            $return = $stop->return_id !== null ? $returns->get($stop->return_id) : null;

            return [
                'id' => (int) $stop->id,
                'status' => $stop->status,
                'collected' => number_format((float) $stop->collected, 2, '.', ''),
                'method' => $stop->method ?? 'cash',
                'refused' => $stop->refused ?? null,
                // The return raised for those goods: waiting until it is received.
                'return' => $return ? [
                    'number' => $return->return_number,
                    'value' => number_format((float) $return->refund_amount, 2, '.', ''),
                    'waiting' => in_array($return->status, ['pending', 'approved'], true),
                    'rejected' => $return->status === 'rejected',
                ] : null,
                'received_by' => $stop->received_by ?? null,
                'signed' => (bool) $stop->signed,
                // Where the stop was marked: for the office, not other riders.
                'lat' => $manage && ($stop->lat ?? null) !== null ? (float) $stop->lat : null,
                'lng' => $manage && ($stop->lng ?? null) !== null ? (float) $stop->lng : null,
                'note' => $stop->note,
                'done_at' => $stop->done_at,
                'order' => $order ? $this->orderRow($order) + [
                    'customer_id' => $order->customer_id !== null ? (int) $order->customer_id : null,
                    'delivery_note' => $order->customer_id !== null ? $notes->get($order->customer_id) : null,
                    'items' => $order->items->map(fn ($item) => [
                        'id' => (int) $item->id, 'name' => $item->product_name, 'sku' => $item->sku, 'quantity' => (int) $item->quantity,
                    ])->values(),
                ] : null,
            ];
        })->values();

        $toCollect = (float) $rows->where('status', 'pending')->sum(fn ($row) => (float) ($row['order']['due'] ?? 0));

        return [
            'run' => $this->summaries($organizationId, collect([$run]))[0] + [
                'to_collect' => number_format($toCollect, 2, '.', ''),
            ],
            'stops' => $rows,
        ];
    }
}
