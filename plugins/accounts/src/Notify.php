<?php

declare(strict_types=1);

namespace Plugins\Accounts;

use App\Domains\Notifications\Models\Notification;
use App\Domains\Organizations\Models\User;
use App\Domains\Organizations\Services\ActiveOrganization;
use App\Domains\Organizations\Support\OrganizationCalendar;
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
            // As it stands now, after this payment.
            $paidNow = DB::table('orders')->where('id', $payment->order_id)->value('amount_paid');

            self::write($organizationId, app(ActiveOrganization::class)->membersIn($organizationId, 'view_payments'), 'order_notifications',
                $refund ? 'payment_refunded' : 'payment_received',
                ($refund ? 'Refund paid: ' : 'Payment received: ').$money,
                ($refund ? 'Paid back on' : 'Received on')." order {$number}".($customer !== '' ? " from {$customer}" : '').", by {$words}"
                .($payment->reference ? " (reference {$payment->reference})" : '').($by ? ", recorded by {$by}" : '').'. '
                .'Order total '.trim(($order->currency ?? '').' '.number_format((float) ($order->total ?? 0), 2))
                .', paid so far '.number_format((float) ($paidNow ?? 0), 2).', still to collect '.number_format(max(0, (float) ($order->total ?? 0) - (float) ($paidNow ?? 0)), 2).'.',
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
                'Cheque '.$cheque->cheque_no.($cheque->bank_name ? " ({$cheque->bank_name})" : '').' for '.number_format((float) $cheque->amount, 2)
                .($cheque->party_name ? ($cheque->direction === 'received' ? " from {$cheque->party_name}" : " to {$cheque->party_name}") : '')
                .', dated '.date('j M Y', strtotime((string) $cheque->cheque_date)).', was returned unpaid by the bank. '
                .($cheque->direction === 'received'
                    ? 'The amount is owed by the customer again: call them for a new cheque or another way to pay.'
                    : 'The amount is owed to the supplier again: fund the account and issue a new cheque.'),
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
            $organizationIds = DB::table('acc_cheques')->where('status', 'pending')
                ->when($onlyOrganizationId !== null, fn ($q) => $q->where('organization_id', $onlyOrganizationId))
                ->distinct()->pluck('organization_id');

            foreach ($organizationIds as $organizationId) {
                $organizationId = (int) $organizationId;
                // "Today" is the organization's day: a cheque dated today is
                // due when that day starts there, not when it starts in UTC.
                $today = OrganizationCalendar::todayOf($organizationId)->toDateString();
                $row = DB::table('acc_cheques')->where('organization_id', $organizationId)->where('status', 'pending')
                    ->whereDate('cheque_date', '<=', $today)->selectRaw('COUNT(*) as cheques, SUM(amount) as amount')->first();
                if ($row === null || (int) $row->cheques === 0) {
                    continue;
                }
                if (! Cache::add("accounts.cheques-due.{$organizationId}.{$today}", true, now()->addDays(2))) {
                    continue;
                }
                $list = DB::table('acc_cheques')->where('organization_id', $organizationId)->where('status', 'pending')
                    ->whereDate('cheque_date', '<=', $today)->orderBy('cheque_date')->limit(5)->get()
                    ->map(fn ($cheque) => "{$cheque->cheque_no} ".($cheque->direction === 'received' ? 'from' : 'to').' '.($cheque->party_name ?: 'unnamed')
                        .' '.number_format((float) $cheque->amount, 2).' ('.date('j M', strtotime((string) $cheque->cheque_date)).')')->implode('; ');
                self::write($organizationId, app(ActiveOrganization::class)->membersIn($organizationId, 'accounts.view'), 'system_notifications',
                    'cheques_due', (int) $row->cheques === 1 ? '1 cheque is due' : "{$row->cheques} cheques are due",
                    'Worth '.number_format((float) $row->amount, 2).' in all, dated today or earlier and still pending: '.$list
                    .((int) $row->cheques > 5 ? ' and '.((int) $row->cheques - 5).' more' : '')
                    .'. Deposit the ones received and mark them cleared; mark any that came back as bounced.',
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
