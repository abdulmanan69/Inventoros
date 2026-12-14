<?php

declare(strict_types=1);

namespace Plugins\Accounts;

use App\Domains\Notifications\Models\Notification;
use App\Domains\Organizations\Models\User;
use App\Domains\Organizations\Services\ActiveOrganization;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Bell notifications from the books: money that came in, cheques that fall
 * due and cheques that came back unpaid. Never allowed to fail the action
 * that caused them.
 */
final class Notify
{
    /** A payment or refund was recorded on an order by someone else. */
    public static function payment(mixed $payment, mixed $order = null, mixed $actor = null): void
    {
        self::safely(function () use ($payment, $order, $actor) {
            $organizationId = (int) ($payment->organization_id ?? 0);
            $amount = (float) ($payment->amount ?? 0);
            if ($organizationId === 0 || $amount <= 0 || ($payment->voided_at ?? null) !== null) {
                return;
            }
            $method = (string) (is_object($payment->method ?? null) ? $payment->method->value : ($payment->method ?? ''));
            $type = (string) (is_object($payment->type ?? null) ? $payment->type->value : ($payment->type ?? 'payment'));
            $order ??= DB::table('orders')->where('id', $payment->order_id)->first();
            // A credit for goods that came back is not money received.
            if ($type !== 'refund' && $method === 'other' && $payment->reference !== null && DB::table('return_orders')
                ->where('organization_id', $organizationId)->where('order_id', $payment->order_id)
                ->where('return_number', $payment->reference)->exists()) {
                return;
            }

            $number = (string) ($order->order_number ?? '#'.$payment->order_id);
            $customer = (string) ($order->customer_name ?? '');
            $by = $actor instanceof User ? $actor->name : null;
            $words = ['cash' => 'cash', 'card' => 'card', 'bank_transfer' => 'bank transfer', 'cheque' => 'cheque'][$method] ?? 'other';
            $money = trim((string) ($order->currency ?? '').' '.number_format($amount, 2));
            $refund = $type === 'refund';

            self::write($organizationId, app(ActiveOrganization::class)->membersIn($organizationId, 'view_payments'), 'order_notifications',
                $refund ? 'payment_refunded' : 'payment_received',
                ($refund ? 'Refund paid: ' : 'Payment received: ').$money,
                "{$number}".($customer !== '' ? " ({$customer})" : '').", by {$words}".($by ? ", recorded by {$by}" : '').'.',
                '/orders/'.$payment->order_id, $actor instanceof User ? (int) $actor->id : null, 'normal',
                ['order_id' => (int) $payment->order_id, 'payment_id' => (int) ($payment->id ?? 0)]);
        });
    }

    /** A cheque came back unpaid. */
    public static function chequeBounced(int $organizationId, int $chequeId, int $actorId): void
    {
        self::safely(function () use ($organizationId, $chequeId, $actorId) {
            $cheque = DB::table('acc_cheques')->where('organization_id', $organizationId)->where('id', $chequeId)->first();
            if ($cheque === null) {
                return;
            }
            self::write($organizationId, app(ActiveOrganization::class)->membersIn($organizationId, 'accounts.view'), 'system_notifications',
                'cheque_bounced', "Cheque {$cheque->cheque_no} came back unpaid",
                number_format((float) $cheque->amount, 2).($cheque->party_name ? " from/to {$cheque->party_name}" : '')
                .'. The amount is back on the party\'s balance.',
                '/p/accounts#cheques', $actorId, 'high', ['cheque_id' => $chequeId]);
        });
    }

    /**
     * Once a day per organization: the pending cheques whose date has come.
     * Safe to call any number of times; only the first call of the day tells.
     */
    public static function chequesDue(?int $onlyOrganizationId = null): void
    {
        self::safely(function () use ($onlyOrganizationId) {
            if (! Schema::hasTable('acc_cheques')) {
                return;
            }
            $today = now()->toDateString();
            $due = DB::table('acc_cheques')->where('status', 'pending')->whereDate('cheque_date', '<=', $today)
                ->when($onlyOrganizationId !== null, fn ($q) => $q->where('organization_id', $onlyOrganizationId))
                ->groupBy('organization_id')
                ->selectRaw('organization_id, COUNT(*) as cheques, SUM(amount) as amount')->get();

            foreach ($due as $row) {
                $organizationId = (int) $row->organization_id;
                if (! Cache::add("accounts.cheques-due.{$organizationId}.{$today}", true, now()->addDays(2))) {
                    continue;
                }
                self::write($organizationId, app(ActiveOrganization::class)->membersIn($organizationId, 'accounts.view'), 'system_notifications',
                    'cheques_due', (int) $row->cheques === 1 ? '1 cheque is due' : "{$row->cheques} cheques are due",
                    'Worth '.number_format((float) $row->amount, 2).' in all, dated today or earlier and still pending. Clear them, or mark the ones that came back.',
                    '/p/accounts#cheques', null, 'high', ['cheques' => (int) $row->cheques]);
            }
        });
    }

    private static function safely(callable $work): void
    {
        try {
            $work();
        } catch (\Throwable $e) {
            report($e);
        }
    }

    /**
     * @param  iterable<User>  $users
     * @param  array<string, mixed>  $data
     */
    private static function write(int $organizationId, iterable $users, string $preference, string $type, string $title, string $message, string $url, ?int $except, string $priority, array $data): void
    {
        foreach ($users as $user) {
            // Nobody is told about what they just did themselves.
            if ((int) $user->id === $except || ! (($user->notification_preferences ?? [])[$preference] ?? true)) {
                continue;
            }
            Notification::create([
                'organization_id' => $organizationId,
                'user_id' => $user->id,
                'type' => $type,
                'title' => mb_substr($title, 0, 250),
                'message' => mb_substr($message, 0, 1000),
                'data' => $data,
                'action_url' => $url,
                'priority' => $priority,
            ]);
        }
    }
}
