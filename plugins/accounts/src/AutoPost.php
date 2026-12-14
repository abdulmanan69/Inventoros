<?php

declare(strict_types=1);

namespace Plugins\Accounts;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;

/**
 * Keeps one voucher per warehouse record: a sale, a customer payment, a
 * purchase order's receipts, a received return and a stock adjustment.
 *
 * Every method is idempotent. It reads the record as it is now and makes the
 * voucher match, so it can run from a hook, twice, or from the "sync" button
 * to catch up on records made while the plugin was off.
 */
final class AutoPost
{
    /** Setting that switches each kind of record on or off. */
    private const TOGGLES = [
        'order' => 'sales', 'payment' => 'payments', 'purchase_order' => 'purchases',
        'return' => 'returns', 'adjustment' => 'adjustments',
    ];

    public function __construct(private readonly Books $books) {}

    /** Entry point for hooks: never throws into the warehouse action. */
    public static function on(string $kind, mixed $organizationId, mixed $id): void
    {
        if (! $organizationId || ! $id) {
            return;
        }
        try {
            $books = new Books((int) $organizationId);
            if (! ($books->settings()['auto'][self::TOGGLES[$kind]] ?? true)) {
                return;
            }
            (new self($books))->one($kind, (int) $id);
        } catch (\Throwable $e) {
            Log::warning('Accounts plugin could not post a '.$kind.' voucher.', [
                'organization_id' => $organizationId, 'id' => $id, 'error' => $e->getMessage(),
            ]);
        }
    }

    public function one(string $kind, int $id): void
    {
        match ($kind) {
            'order' => $this->order($id),
            'payment' => $this->payment($id),
            'purchase_order' => $this->purchaseOrder($id),
            'return' => $this->returnOrder($id),
            'adjustment' => $this->adjustment($id),
        };
    }

    /** Post everything not yet posted. Returns how many records were read. */
    public function sync(): array
    {
        $auto = $this->books->settings()['auto'];
        $tables = [
            'order' => 'orders', 'payment' => 'order_payments', 'purchase_order' => 'purchase_orders',
            'return' => 'return_orders', 'adjustment' => 'stock_adjustments',
        ];
        $counts = [];
        foreach ($tables as $kind => $table) {
            $counts[$kind] = 0;
            if (! ($auto[self::TOGGLES[$kind]] ?? true)) {
                continue;
            }
            DB::table($table)->where('organization_id', $this->books->org)->select('id')->orderBy('id')
                ->chunkById(500, function ($rows) use ($kind, &$counts) {
                    foreach ($rows as $row) {
                        $this->one($kind, (int) $row->id);
                        $counts[$kind]++;
                    }
                });
        }

        return $counts;
    }

    public function order(int $id): void
    {
        $b = $this->books;
        $o = DB::table('orders')->where('organization_id', $b->org)->where('id', $id)->first();
        $total = $o ? Books::money($o->total) : 0.0;

        $live = $o
            && ($o->deleted_at ?? null) === null
            && $o->status !== 'cancelled'
            && ! in_array($o->approval_status ?? null, ['pending', 'rejected'], true)
            && $total > 0;
        if (! $live) {
            $b->replace('order', $id, null);

            return;
        }

        $tax = max(0.0, Books::money($o->tax));
        $shipping = max(0.0, Books::money($o->shipping));
        $sales = Books::money($total - $tax - $shipping);
        if ($sales < 0) {
            $sales = $total;
            $tax = 0.0;
            $shipping = 0.0;
        }
        $customer = $o->customer_id ? (int) $o->customer_id : null;

        $lines = [Books::line($b->accountId('receivable'), $total, 0, 'customer', $customer)];
        if ($sales > 0) {
            $lines[] = Books::line($b->accountId('sales'), 0, $sales);
        }
        if ($tax > 0) {
            $lines[] = Books::line($b->accountId('output_tax'), 0, $tax);
        }
        if ($shipping > 0) {
            $lines[] = Books::line($b->accountId('shipping_income'), 0, $shipping);
        }

        $cost = 0.0;
        foreach (DB::table('order_items')->where('order_id', $id)->get(['quantity', 'unit_cost']) as $item) {
            $cost += (float) $item->quantity * (float) ($item->unit_cost ?? 0);
        }
        $cost = Books::money($cost);
        if ($cost > 0) {
            $lines[] = Books::line($b->accountId('cogs'), $cost, 0, null, null, 'Cost of goods sold');
            $lines[] = Books::line($b->accountId('inventory'), 0, $cost, null, null, 'Cost of goods sold');
        }

        $b->replace('order', $id, [
            'type' => 'sales', 'date' => $o->order_date ?? $o->created_at,
            'narration' => 'Sale '.$o->order_number, 'reference' => $o->order_number,
            'payee' => $o->customer_name, 'lines' => $lines,
        ], $o->created_by ? (int) $o->created_by : null);
    }

    public function payment(int $id): void
    {
        $b = $this->books;
        $p = DB::table('order_payments')->where('organization_id', $b->org)->where('id', $id)->first();
        $amount = $p ? Books::money($p->amount) : 0.0;
        if (! $p || $p->voided_at !== null || $amount <= 0) {
            $b->replace('payment', $id, null);

            return;
        }
        // A credit for goods that came back, not money: the sales return
        // voucher has already taken it off the customer's balance.
        if ($p->type !== 'refund' && $p->method === 'other' && $p->reference !== null && DB::table('return_orders')
            ->where('organization_id', $b->org)->where('order_id', $p->order_id)->where('return_number', $p->reference)->exists()) {
            $b->replace('payment', $id, null);

            return;
        }
        $o = DB::table('orders')->where('id', $p->order_id)->first();
        $customer = $o && $o->customer_id ? (int) $o->customer_id : null;
        $money = $b->moneyAccount((string) $p->method);
        $receivable = $b->accountId('receivable');
        $refund = $p->type === 'refund';
        $number = $o->order_number ?? ('#'.$p->order_id);

        $b->replace('payment', $id, [
            'type' => $refund ? 'refund' : 'receipt', 'date' => $p->paid_at ?? $p->created_at,
            'narration' => ($refund ? 'Refund on ' : 'Payment for ').$number,
            'reference' => $p->reference ?: $number, 'payee' => $o->customer_name ?? null,
            'lines' => $refund
                ? [Books::line($receivable, $amount, 0, 'customer', $customer), Books::line($money, 0, $amount)]
                : [Books::line($money, $amount, 0), Books::line($receivable, 0, $amount, 'customer', $customer)],
        ], $p->user_id ? (int) $p->user_id : null);
    }

    public function purchaseOrder(int $id): void
    {
        $b = $this->books;
        $po = DB::table('purchase_orders')->where('organization_id', $b->org)->where('id', $id)->first();
        if (! $po || ($po->deleted_at ?? null) !== null) {
            $b->replace('purchase_order', $id, null);

            return;
        }
        $rate = (float) ($po->exchange_rate ?? 0);
        $rate = $rate > 0 ? $rate : 1.0;

        $goods = 0.0;
        $tax = 0.0;
        foreach (DB::table('purchase_order_items')->where('purchase_order_id', $id)->get() as $item) {
            $received = (float) $item->quantity_received;
            if ($received <= 0) {
                continue;
            }
            $goods += $received * (float) $item->unit_cost;
            $ordered = (float) $item->quantity_ordered;
            $tax += $ordered > 0 ? (float) ($item->tax ?? 0) * min(1.0, $received / $ordered) : 0.0;
        }
        $goods = Books::money($goods * $rate);
        $tax = Books::money($tax * $rate);
        $shipping = $po->status === 'received' ? Books::money((float) ($po->shipping ?? 0) * $rate) : 0.0;
        $total = Books::money($goods + $tax + $shipping);
        if ($total <= 0) {
            $b->replace('purchase_order', $id, null);

            return;
        }

        $lines = [];
        if ($goods > 0) {
            $lines[] = Books::line($b->accountId('inventory'), $goods, 0);
        }
        if ($tax > 0) {
            $lines[] = Books::line($b->accountId('input_tax'), $tax, 0);
        }
        if ($shipping > 0) {
            $lines[] = Books::line($b->accountId('purchase_costs'), $shipping, 0, null, null, 'Freight and delivery');
        }
        $lines[] = Books::line($b->accountId('payable'), 0, $total, 'supplier', $po->supplier_id ? (int) $po->supplier_id : null);

        $supplier = $po->supplier_id ? DB::table('suppliers')->where('id', $po->supplier_id)->value('name') : null;
        $b->replace('purchase_order', $id, [
            'type' => 'purchase', 'date' => $po->received_date ?? $po->updated_at,
            'narration' => 'Goods received on '.$po->po_number, 'reference' => $po->po_number,
            'payee' => $supplier, 'lines' => $lines,
        ], $po->created_by ? (int) $po->created_by : null);
    }

    public function returnOrder(int $id): void
    {
        $b = $this->books;
        $r = DB::table('return_orders')->where('organization_id', $b->org)->where('id', $id)->first();
        if (! $r || ! in_array($r->status, ['received', 'completed'], true)) {
            $b->replace('return', $id, null);

            return;
        }
        $o = DB::table('orders')->where('id', $r->order_id)->first();
        $customer = $o && $o->customer_id ? (int) $o->customer_id : null;
        $refund = Books::money($r->refund_amount);

        $restocked = 0.0;
        $items = DB::table('return_order_items')
            ->leftJoin('order_items', 'order_items.id', '=', 'return_order_items.order_item_id')
            ->where('return_order_items.return_order_id', $id)
            ->get(['return_order_items.quantity', 'return_order_items.restock', 'order_items.unit_cost']);
        foreach ($items as $item) {
            if ($item->restock) {
                $restocked += (float) $item->quantity * (float) ($item->unit_cost ?? 0);
            }
        }
        $restocked = Books::money($restocked);

        $lines = [];
        if ($refund > 0) {
            $lines[] = Books::line($b->accountId('sales_returns'), $refund, 0);
            $lines[] = Books::line($b->accountId('receivable'), 0, $refund, 'customer', $customer);
        }
        if ($restocked > 0) {
            $lines[] = Books::line($b->accountId('inventory'), $restocked, 0, null, null, 'Returned to stock');
            $lines[] = Books::line($b->accountId('cogs'), 0, $restocked, null, null, 'Returned to stock');
        }
        if ($lines === []) {
            $b->replace('return', $id, null);

            return;
        }

        $b->replace('return', $id, [
            'type' => 'sales_return', 'date' => $r->completed_at ?? $r->updated_at,
            'narration' => 'Sales return '.$r->return_number.($o ? ' on '.$o->order_number : ''),
            'reference' => $r->return_number, 'payee' => $o->customer_name ?? null, 'lines' => $lines,
        ], $r->processed_by ? (int) $r->processed_by : null);
    }

    /**
     * A stock correction that is not part of a sale, purchase, return or
     * transfer: a recount, damage, loss or audit variance.
     */
    public function adjustment(int $id): void
    {
        $b = $this->books;
        $a = DB::table('stock_adjustments')->where('organization_id', $b->org)->where('id', $id)->first();
        if (! $a) {
            $b->replace('adjustment', $id, null);

            return;
        }
        $reference = strtolower((string) ($a->reference_type ?? ''));
        $type = strtolower((string) $a->type);
        $skipTypes = ['return', 'transfer', 'transfer_in', 'transfer_out', 'sale', 'order', 'purchase', 'receipt', 'production', 'consumption'];
        if (in_array($type, $skipTypes, true) || preg_match('/order|transfer|return|work/', $reference) === 1) {
            return;
        }
        if (Schema::hasTable('acc_purchase_return_items')) {
            $ours = DB::table('acc_purchase_return_items')->where('organization_id', $b->org)
                ->where(fn ($q) => $q->where('stock_adjustment_id', $id)->orWhere('void_adjustment_id', $id))->exists();
            if ($ours) {
                return;
            }
        }

        $quantity = (float) $a->adjustment_quantity;
        $cost = 0.0;
        if ($a->product_variant_id ?? null) {
            $cost = (float) (DB::table('product_variants')->where('id', $a->product_variant_id)->value('purchase_price') ?? 0);
        }
        if ($cost <= 0 && $a->product_id) {
            $cost = (float) (DB::table('products')->where('id', $a->product_id)->value('purchase_price') ?? 0);
        }
        $value = Books::money(abs($quantity) * $cost);
        if ($value <= 0) {
            return;
        }

        $inventory = $b->accountId('inventory');
        // Stock entered when a product is set up or imported is opening
        // stock, not a gain: it goes against opening balance equity.
        $expense = $b->accountId(in_array($type, ['opening_stock', 'opening', 'imported', 'import'], true) ? 'opening' : 'stock_adjustments');
        $memo = ucfirst($type).($a->reason ? ': '.$a->reason : '');
        $b->replace('adjustment', $id, [
            'type' => 'stock', 'date' => $a->created_at,
            'narration' => 'Stock adjustment ('.$type.')'.($a->reason ? ': '.$a->reason : ''),
            'lines' => $quantity > 0
                ? [Books::line($inventory, $value, 0, null, null, $memo), Books::line($expense, 0, $value, null, null, $memo)]
                : [Books::line($expense, $value, 0, null, null, $memo), Books::line($inventory, 0, $value, null, null, $memo)],
        ], $a->user_id ? (int) $a->user_id : null);
    }

    /** What the stock on the shelves is worth at purchase price. */
    public function stockValue(): float
    {
        $org = $this->books->org;
        $simple = DB::table('products')->where('organization_id', $org)->whereNull('deleted_at')
            ->where(fn ($q) => $q->where('has_variants', false)->orWhereNull('has_variants'))
            ->selectRaw('SUM(stock * COALESCE(purchase_price, 0)) AS value')->value('value');
        $variants = DB::table('product_variants')
            ->join('products', 'products.id', '=', 'product_variants.product_id')
            ->where('products.organization_id', $org)->whereNull('products.deleted_at')
            ->whereNull('product_variants.deleted_at')->where('products.has_variants', true)
            ->selectRaw('SUM(product_variants.stock * COALESCE(product_variants.purchase_price, products.purchase_price, 0)) AS value')
            ->value('value');

        return Books::money((float) $simple + (float) $variants);
    }
}
