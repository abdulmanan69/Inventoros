<?php

declare(strict_types=1);

namespace Plugins\Dispatch;

use App\Domains\Platform\Exceptions\BusinessRuleException;
use App\Domains\Sales\Enums\OrderStatus;
use App\Domains\Sales\Models\Order;
use App\Domains\Sales\Services\OrderPaymentService;
use App\Domains\Sales\Services\OrderService;
use App\Services\WarehouseAccessService;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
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
            'riders' => $this->riders($organizationId),
            'vehicles' => $this->vehicles($organizationId),
            'users' => $manage
                // Members, not only the accounts whose home is this organization.
                ? DB::table('users')->join('organization_user', 'organization_user.user_id', '=', 'users.id')
                    ->where('organization_user.organization_id', $organizationId)
                    ->orderBy('users.name')->get(['users.id', 'users.name'])
                : [],
            'today' => now()->toDateString(),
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

        return response()->json(['runs' => $this->summaries($organizationId, $runs)]);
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
            DB::transaction(function () use ($organizationId, $id) {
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

    /** What happened at one stop. */
    public function result(Request $request, int $id): JsonResponse
    {
        $user = $request->user();
        $organizationId = (int) $user->organization_id;
        $data = $request->validate([
            'status' => ['required', Rule::in(self::RESULTS)],
            'collected' => 'nullable|numeric|decimal:0,2|min:0|max:99999999',
            'note' => 'nullable|string|max:500',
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

                if ($data['status'] === 'delivered') {
                    $order = Order::withoutGlobalScopes()->where('organization_id', $organizationId)->findOrFail($stop->order_id);
                    $collected = number_format((float) ($data['collected'] ?? 0), 2, '.', '');

                    if ((float) $collected > 0) {
                        $rider = DB::table('dsp_riders')->where('id', $run->rider_id)->value('name');
                        $paymentId = $this->payments->record($order, $user, [
                            'amount' => $collected,
                            'method' => 'cash',
                            'reference' => $run->number,
                            'notes' => "Cash on delivery, rider {$rider}",
                        ])->id;
                    }

                    try {
                        $this->orders->transitionStatus($order->fresh(), OrderStatus::DELIVERED);
                    } catch (BusinessRuleException $e) {
                        throw ValidationException::withMessages(['status' => $e->getMessage()]);
                    }
                } elseif ($note === '') {
                    throw ValidationException::withMessages(['note' => 'Say why the order was not delivered.']);
                }

                DB::table('dsp_stops')->where('id', $id)->update([
                    'status' => $data['status'],
                    'collected' => $collected,
                    'payment_id' => $paymentId,
                    'note' => $note !== '' ? $note : null,
                    'done_by' => $user->id,
                    'done_at' => now(),
                    'updated_at' => now(),
                ]);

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
                    'status' => 'pending', 'note' => null, 'done_by' => null, 'done_at' => null, 'updated_at' => now(),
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
        ]);

        return $this->guard(function () use ($request, $user, $organizationId, $data, $id) {
            DB::transaction(function () use ($user, $organizationId, $data, $id) {
                $run = $this->lockRun($organizationId, $id);
                $this->must($run->status === 'out', 'Only a run that is out can be settled.');
                $this->must(! DB::table('dsp_stops')->where('run_id', $id)->where('status', 'pending')->exists(),
                    'Mark every stop before settling the run.');

                $expected = (float) DB::table('dsp_stops')->where('run_id', $id)->sum('collected');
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
            });

            return $this->detail($request, $id);
        });
    }

    // -------------------------------------------------------------- helpers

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

    private function riders(int $organizationId): Collection
    {
        return DB::table('dsp_riders')->where('organization_id', $organizationId)->orderBy('name')
            ->get(['id', 'name', 'phone', 'user_id', 'is_active'])
            ->map(fn ($row) => ['id' => (int) $row->id, 'name' => $row->name, 'phone' => $row->phone,
                'user_id' => $row->user_id !== null ? (int) $row->user_id : null, 'is_active' => (bool) $row->is_active]);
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
        $stops = DB::table('dsp_stops')->whereIn('run_id', $runs->pluck('id'))->get(['run_id', 'status', 'collected'])->groupBy('run_id');

        return $runs->map(function ($run) use ($riders, $vehicles, $stops) {
            $own = $stops->get($run->id, collect());
            $vehicle = $run->vehicle_id ? $vehicles->get($run->vehicle_id) : null;
            $collected = (float) $own->sum(fn ($stop) => (float) $stop->collected);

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
                'cash_handed' => $run->cash_handed !== null ? number_format((float) $run->cash_handed, 2, '.', '') : null,
                'difference' => $run->cash_handed !== null ? number_format((float) $run->cash_handed - $collected, 2, '.', '') : null,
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

        $stops = DB::table('dsp_stops')->where('run_id', $id)->orderBy('position')->orderBy('id')->get();
        $orders = Order::withoutGlobalScopes()->where('organization_id', $organizationId)
            ->whereIn('id', $stops->pluck('order_id'))->with(['customer', 'items'])->get()->keyBy('id');

        $rows = $stops->map(function ($stop) use ($orders) {
            $order = $orders->get($stop->order_id);

            return [
                'id' => (int) $stop->id,
                'status' => $stop->status,
                'collected' => number_format((float) $stop->collected, 2, '.', ''),
                'note' => $stop->note,
                'done_at' => $stop->done_at,
                'order' => $order ? $this->orderRow($order) + [
                    'items' => $order->items->map(fn ($item) => [
                        'name' => $item->product_name, 'sku' => $item->sku, 'quantity' => (int) $item->quantity,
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
