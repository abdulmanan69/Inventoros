<?php

declare(strict_types=1);

namespace Plugins\Dispatch;

use App\Domains\Currency\Support\Money;
use App\Domains\Organizations\Models\User;
use App\Domains\Sales\Models\Order;
use App\Domains\Sales\Models\OrderPayment;
use App\Domains\Sales\Models\ReturnOrder;
use App\Domains\Sales\Services\OrderPaymentService;
use App\Domains\Sales\Services\ReturnOrderService;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Goods a customer did not take at the door.
 *
 * The rider's stop raises a pending return. When the goods are back in the
 * warehouse the return is received, which puts the stock back, and the order
 * is credited for the value of those goods so the customer is no longer
 * asked to pay for them.
 */
final class RefusedGoods
{
    /** Payment method of the credit: no money moved. */
    public const METHOD = 'other';

    /**
     * Receive every return raised on a run's stops that is still waiting.
     * Called when the run is settled, with the rider and the goods back.
     *
     * @return int how many returns were received
     */
    public static function receiveForRun(int $organizationId, int $runId, User $actor): int
    {
        $ids = DB::table('dsp_stops')->where('organization_id', $organizationId)->where('run_id', $runId)
            ->whereNotNull('return_id')->pluck('return_id');
        if ($ids->isEmpty()) {
            return 0;
        }

        $service = app(ReturnOrderService::class);
        $received = 0;
        $returns = ReturnOrder::withoutGlobalScopes()->where('organization_id', $organizationId)
            ->whereIn('id', $ids)->whereIn('status', ['pending', 'approved'])->get();
        foreach ($returns as $return) {
            try {
                if ($return->status === 'pending') {
                    $service->approve($return, $actor);
                }
                $service->receive($return, $actor);
                $received++;
            } catch (AuthorizationException) {
                throw ValidationException::withMessages(['goods_back' => "You cannot receive return {$return->return_number}: its goods belong to a warehouse you do not work in. Untick \"The goods not taken are back\" and let that warehouse receive it under Returns."]);
            }
        }

        return $received;
    }

    /**
     * A return was received. If it came from a delivery stop and the order
     * still has a balance, credit the order for the goods that came back.
     */
    public static function credit(mixed $return, mixed $user): void
    {
        if (! $return instanceof ReturnOrder) {
            return;
        }
        $organizationId = (int) $return->organization_id;
        $stop = DB::table('dsp_stops')->where('organization_id', $organizationId)->where('return_id', $return->id)->first();
        if ($stop === null) {
            return;
        }

        $order = Order::withoutGlobalScopes()->where('organization_id', $organizationId)->find($return->order_id);
        if ($order === null) {
            return;
        }
        // Once only, however often the hook runs.
        $credited = OrderPayment::withoutGlobalScopes()->where('organization_id', $organizationId)
            ->where('order_id', $order->id)->where('reference', $return->return_number)->exists();
        $amount = Money::min($return->refund_amount, $order->balanceDue());
        if ($credited || Money::compare($amount, '0') <= 0) {
            return;
        }

        $actor = $user instanceof User ? $user : User::query()->find($return->processed_by ?? $stop->done_by);
        if ($actor === null) {
            return;
        }

        app(OrderPaymentService::class)->record($order, $actor, [
            'amount' => $amount,
            'method' => self::METHOD,
            'reference' => $return->return_number,
            'notes' => "Credit for goods not taken at delivery (return {$return->return_number}). No money was received.",
        ]);
    }
}
