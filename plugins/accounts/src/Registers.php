<?php

declare(strict_types=1);

namespace Plugins\Accounts;

use App\Domains\Approvals\Services\ApprovalService;
use App\Domains\Stock\Models\StockAdjustment;
use App\Models\Inventory\Product;
use App\Models\Inventory\ProductLocation;
use App\Models\Inventory\ProductVariant;
use App\Services\WarehouseAccessService;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

/** Fixed assets, employees and purchase returns: registers that post vouchers. */
final class Registers
{
    public function __construct(private readonly Books $books) {}

    // ---------------------------------------------------------------- assets

    public function assets(): array
    {
        $accounts = DB::table('acc_accounts')->where('organization_id', $this->books->org)->pluck('name', 'id');

        return DB::table('acc_assets')->where('organization_id', $this->books->org)->orderByDesc('id')->get()
            ->map(fn ($a) => [
                'id' => (int) $a->id, 'name' => $a->name, 'code' => $a->code,
                'account_id' => (int) $a->account_id, 'account' => $accounts[$a->account_id] ?? '',
                'purchased_on' => Books::day($a->purchased_on), 'cost' => Books::money($a->cost),
                'salvage' => Books::money($a->salvage), 'life_months' => (int) $a->life_months,
                'depreciated' => Books::money($a->depreciated),
                'book_value' => Books::money((float) $a->cost - (float) $a->depreciated),
                'depreciated_through' => $a->depreciated_through ? Books::day($a->depreciated_through) : null,
                'status' => $a->status, 'disposed_on' => $a->disposed_on ? Books::day($a->disposed_on) : null,
                'disposal_amount' => $a->disposal_amount !== null ? Books::money($a->disposal_amount) : null,
                'notes' => $a->notes,
            ])->all();
    }

    public function createAsset(array $data, ?int $userId): int
    {
        $org = $this->books->org;
        $account = DB::table('acc_accounts')->where('organization_id', $org)->where('id', (int) $data['account_id'])->first();
        if (! $account || $account->kind !== 'fixed_asset') {
            throw new BooksException('Choose a fixed asset account.');
        }
        $from = DB::table('acc_accounts')->where('organization_id', $org)->where('id', (int) $data['paid_from_account_id'])->first();
        if (! $from || ! (in_array($from->kind, ['cash', 'bank', 'payable'], true) || in_array($from->system_key, ['opening', 'capital'], true))) {
            throw new BooksException('Choose how the asset was paid for: cash, bank, on credit, or opening balance.');
        }
        $cost = Books::money($data['cost']);
        $salvage = Books::money($data['salvage'] ?? 0);
        if ($cost <= 0 || $salvage < 0 || $salvage >= $cost) {
            throw new BooksException('The cost must be above zero and above the resale (salvage) value.');
        }
        $date = Books::day($data['purchased_on']);

        return DB::transaction(function () use ($data, $org, $account, $from, $cost, $salvage, $date, $userId) {
            $id = (int) DB::table('acc_assets')->insertGetId([
                'organization_id' => $org, 'name' => trim((string) $data['name']), 'code' => $data['code'] ?? null,
                'account_id' => (int) $account->id, 'purchased_on' => $date, 'cost' => Books::fmt($cost),
                'salvage' => Books::fmt($salvage), 'life_months' => max(1, (int) ($data['life_months'] ?? 60)),
                'depreciated' => '0.00', 'status' => 'active', 'notes' => $data['notes'] ?? null,
                'created_at' => now(), 'updated_at' => now(),
            ]);
            $voucherId = $this->books->post([
                'type' => 'asset', 'date' => $date, 'narration' => 'Asset bought: '.trim((string) $data['name']),
                'source_type' => 'asset', 'source_id' => $id,
                'lines' => [
                    Books::line((int) $account->id, $cost, 0, null, null, trim((string) $data['name'])),
                    Books::line((int) $from->id, 0, $cost, $from->kind === 'payable' ? 'supplier' : null,
                        $from->kind === 'payable' && ! empty($data['supplier_id']) ? (int) $data['supplier_id'] : null),
                ],
            ], $userId);
            DB::table('acc_assets')->where('id', $id)->update(['voucher_id' => $voucherId]);

            return $id;
        });
    }

    /** Straight-line depreciation for every active asset, up to $through. */
    public function depreciate(string $through, ?int $userId): array
    {
        $through = Books::day($through);
        $end = Carbon::parse($through);
        $expense = $this->books->accountId('depreciation');
        $accumulated = $this->books->accountId('accumulated_depreciation');
        $lines = [];
        $updates = [];
        $total = 0.0;

        foreach (DB::table('acc_assets')->where('organization_id', $this->books->org)->where('status', 'active')->get() as $a) {
            $start = Carbon::parse($a->purchased_on);
            if ($end->lessThan($start)) {
                continue;
            }
            $life = max(1, (int) $a->life_months);
            $months = min($life, (int) floor($start->diffInMonths($end)));
            $target = Books::money(((float) $a->cost - (float) $a->salvage) * $months / $life);
            $delta = Books::money($target - (float) $a->depreciated);
            if ($delta <= 0) {
                continue;
            }
            $lines[] = Books::line($expense, $delta, 0, null, null, $a->name);
            $lines[] = Books::line($accumulated, 0, $delta, null, null, $a->name);
            $updates[(int) $a->id] = $target;
            $total += $delta;
        }
        if ($lines === []) {
            return ['posted' => false, 'amount' => 0.0, 'assets' => 0];
        }

        DB::transaction(function () use ($lines, $updates, $through, $userId) {
            $this->books->post([
                'type' => 'depreciation', 'date' => $through, 'narration' => 'Depreciation up to '.$through,
                'source_type' => 'depreciation', 'lines' => $lines,
            ], $userId);
            foreach ($updates as $id => $target) {
                DB::table('acc_assets')->where('id', $id)->update([
                    'depreciated' => Books::fmt($target), 'depreciated_through' => $through, 'updated_at' => now(),
                ]);
            }
        });

        return ['posted' => true, 'amount' => Books::money($total), 'assets' => count($updates)];
    }

    public function disposeAsset(int $id, array $data, ?int $userId): void
    {
        $org = $this->books->org;
        $asset = DB::table('acc_assets')->where('organization_id', $org)->where('id', $id)->first();
        if (! $asset || $asset->status !== 'active') {
            throw new BooksException('That asset is not active.');
        }
        $amount = Books::money($data['amount'] ?? 0);
        $date = Books::day($data['date'] ?? null);
        $cost = Books::money($asset->cost);
        $depreciated = Books::money($asset->depreciated);

        $lines = [];
        if ($amount > 0) {
            $money = DB::table('acc_accounts')->where('organization_id', $org)->where('id', (int) ($data['account_id'] ?? 0))
                ->whereIn('kind', ['cash', 'bank'])->first();
            if (! $money) {
                throw new BooksException('Choose the cash or bank account the sale money went into.');
            }
            $lines[] = Books::line((int) $money->id, $amount, 0, null, null, 'Sale of '.$asset->name);
        }
        if ($depreciated > 0) {
            $lines[] = Books::line($this->books->accountId('accumulated_depreciation'), $depreciated, 0, null, null, $asset->name);
        }
        $lines[] = Books::line((int) $asset->account_id, 0, $cost, null, null, $asset->name);
        $difference = Books::money($cost - $depreciated - $amount);
        if ($difference > 0) {
            $lines[] = Books::line($this->books->accountId('disposal'), $difference, 0, null, null, 'Loss on '.$asset->name);
        } elseif ($difference < 0) {
            $lines[] = Books::line($this->books->accountId('disposal'), 0, -$difference, null, null, 'Gain on '.$asset->name);
        }

        DB::transaction(function () use ($asset, $id, $lines, $date, $amount, $userId) {
            $this->books->post([
                'type' => 'disposal', 'date' => $date, 'narration' => 'Asset disposed: '.$asset->name,
                'source_type' => 'asset_disposal', 'source_id' => $id, 'lines' => $lines,
            ], $userId);
            DB::table('acc_assets')->where('id', $id)->update([
                'status' => 'disposed', 'disposed_on' => $date, 'disposal_amount' => Books::fmt($amount), 'updated_at' => now(),
            ]);
        });
    }

    // ------------------------------------------------------------- employees

    public function employees(): array
    {
        $org = $this->books->org;
        $advances = [];
        $rows = DB::table('acc_lines')->where('organization_id', $org)->where('posted', true)
            ->where('account_id', $this->books->accountId('advances'))->where('party_type', 'employee')
            ->selectRaw('party_id, SUM(debit) AS debit_total, SUM(credit) AS credit_total')->groupBy('party_id')->get();
        foreach ($rows as $row) {
            $advances[(int) $row->party_id] = Books::money((float) $row->debit_total - (float) $row->credit_total);
        }

        return DB::table('acc_employees')->where('organization_id', $org)->orderBy('name')->get()
            ->map(fn ($e) => [
                'id' => (int) $e->id, 'name' => $e->name, 'code' => $e->code, 'designation' => $e->designation,
                'phone' => $e->phone, 'national_id' => $e->national_id,
                'joined_on' => $e->joined_on ? Books::day($e->joined_on) : null,
                'salary' => Books::money($e->salary), 'is_active' => (bool) $e->is_active, 'notes' => $e->notes,
                'allowance' => Books::money($e->allowance ?? 0), 'tax' => Books::money($e->tax ?? 0),
                'advance' => $advances[(int) $e->id] ?? 0.0,
            ])->all();
    }

    public function saveEmployee(array $data, ?int $id = null): int
    {
        $row = [
            'name' => trim((string) $data['name']), 'code' => $data['code'] ?? null,
            'designation' => $data['designation'] ?? null, 'phone' => $data['phone'] ?? null,
            'national_id' => $data['national_id'] ?? null,
            'joined_on' => ! empty($data['joined_on']) ? Books::day($data['joined_on']) : null,
            'salary' => Books::fmt($data['salary'] ?? 0), 'is_active' => (bool) ($data['is_active'] ?? true),
            'allowance' => Books::fmt($data['allowance'] ?? 0), 'tax' => Books::fmt($data['tax'] ?? 0),
            'notes' => $data['notes'] ?? null, 'updated_at' => now(),
        ];
        if ($id === null) {
            return (int) DB::table('acc_employees')->insertGetId($row + ['organization_id' => $this->books->org, 'created_at' => now()]);
        }
        $updated = DB::table('acc_employees')->where('organization_id', $this->books->org)->where('id', $id)->update($row);
        if ($updated === 0 && ! DB::table('acc_employees')->where('organization_id', $this->books->org)->where('id', $id)->exists()) {
            throw new BooksException('That employee does not exist.');
        }

        return $id;
    }

    public function paySalary(array $data, ?int $userId): int
    {
        $org = $this->books->org;
        $employee = DB::table('acc_employees')->where('organization_id', $org)->where('id', (int) $data['employee_id'])->first();
        if (! $employee) {
            throw new BooksException('That employee does not exist.');
        }
        $amount = Books::money($data['amount']);
        $deduct = Books::money($data['deduct_advance'] ?? 0);
        if ($amount <= 0 || $deduct < 0 || $deduct > $amount) {
            throw new BooksException('The salary must be above zero, and the advance deducted cannot be more than the salary.');
        }
        $money = DB::table('acc_accounts')->where('organization_id', $org)->where('id', (int) $data['account_id'])
            ->whereIn('kind', ['cash', 'bank'])->first();
        if (! $money) {
            throw new BooksException('Choose the cash or bank account the salary is paid from.');
        }
        $month = (string) ($data['month'] ?? '');
        $lines = [Books::line($this->books->accountId('salaries'), $amount, 0, 'employee', (int) $employee->id, 'Salary '.$month)];
        if ($deduct > 0) {
            $lines[] = Books::line($this->books->accountId('advances'), 0, $deduct, 'employee', (int) $employee->id, 'Advance recovered');
        }
        if ($amount - $deduct > 0) {
            $lines[] = Books::line((int) $money->id, 0, Books::money($amount - $deduct));
        }

        return $this->books->post([
            'type' => 'salary', 'date' => $data['date'] ?? null,
            'narration' => trim('Salary '.$month.': '.$employee->name), 'payee' => $employee->name, 'lines' => $lines,
        ], $userId);
    }

    // ------------------------------------------------------ purchase returns

    public function purchaseReturns(): array
    {
        $org = $this->books->org;
        $returns = DB::table('acc_purchase_returns')->where('organization_id', $org)->orderByDesc('id')->limit(200)->get();
        if ($returns->isEmpty()) {
            return [];
        }
        $suppliers = DB::table('suppliers')->whereIn('id', $returns->pluck('supplier_id')->unique()->all())->pluck('name', 'id');
        $items = DB::table('acc_purchase_return_items')->whereIn('purchase_return_id', $returns->pluck('id')->all())
            ->orderBy('id')->get()->groupBy('purchase_return_id');

        return $returns->map(fn ($r) => [
            'id' => (int) $r->id, 'number' => $r->number, 'date' => Books::day($r->date),
            'supplier_id' => (int) $r->supplier_id, 'supplier' => $suppliers[$r->supplier_id] ?? '',
            'total' => Books::money($r->total), 'status' => $r->status, 'notes' => $r->notes,
            'voucher_id' => $r->voucher_id ? (int) $r->voucher_id : null,
            'items' => collect($items[$r->id] ?? [])->map(fn ($i) => [
                'name' => $i->name, 'sku' => $i->sku, 'quantity' => (int) $i->quantity,
                'unit_cost' => Books::money($i->unit_cost), 'total' => Books::money($i->total),
            ])->all(),
        ])->all();
    }

    /** Products and variants matching a search, with their cost. */
    public function searchProducts(string $term): array
    {
        $org = $this->books->org;
        $like = '%'.mb_strtolower(trim($term)).'%';
        $out = [];
        $products = DB::table('products')->where('organization_id', $org)->whereNull('deleted_at')
            ->where(fn ($q) => $q->whereRaw('LOWER(name) LIKE ?', [$like])->orWhereRaw('LOWER(sku) LIKE ?', [$like])->orWhere('barcode', trim($term)))
            ->orderBy('name')->limit(15)->get(['id', 'name', 'sku', 'purchase_price', 'stock', 'has_variants']);
        foreach ($products as $p) {
            if (! $p->has_variants) {
                $out[] = ['product_id' => (int) $p->id, 'variant_id' => null, 'name' => $p->name, 'sku' => $p->sku,
                    'cost' => Books::money($p->purchase_price), 'stock' => (int) $p->stock];

                continue;
            }
            $variants = DB::table('product_variants')->where('product_id', $p->id)->whereNull('deleted_at')
                ->limit(30)->get(['id', 'sku', 'purchase_price', 'stock']);
            foreach ($variants as $v) {
                $out[] = ['product_id' => (int) $p->id, 'variant_id' => (int) $v->id, 'name' => $p->name, 'sku' => $v->sku,
                    'cost' => Books::money($v->purchase_price ?? $p->purchase_price), 'stock' => (int) $v->stock];
            }
        }

        return $out;
    }

    public function createPurchaseReturn(mixed $user, array $data, ApprovalService $approvals, WarehouseAccessService $access): int
    {
        $org = $this->books->org;
        $supplier = DB::table('suppliers')->where('organization_id', $org)->where('id', (int) $data['supplier_id'])->first();
        if (! $supplier) {
            throw new BooksException('That supplier does not exist.');
        }
        $date = Books::day($data['date'] ?? null);
        if ($this->books->locked($date)) {
            throw new BooksException('The books are closed for that date.');
        }

        return DB::transaction(function () use ($user, $data, $org, $supplier, $date, $approvals, $access) {
            $seq = (int) DB::table('acc_purchase_returns')->where('organization_id', $org)->max('seq') + 1;
            $number = 'PRN-'.str_pad((string) $seq, 5, '0', STR_PAD_LEFT);
            $id = (int) DB::table('acc_purchase_returns')->insertGetId([
                'organization_id' => $org, 'seq' => $seq, 'number' => $number, 'supplier_id' => (int) $supplier->id,
                'date' => $date, 'total' => '0.00', 'notes' => $data['notes'] ?? null, 'status' => 'posted',
                'created_by' => $user->id, 'created_at' => now(), 'updated_at' => now(),
            ]);

            $total = 0.0;
            foreach ($data['items'] as $item) {
                [$product, $variant] = $this->target((int) $item['product_id'], $item['variant_id'] ?? null);
                $locationId = null;
                if (! empty($item['location_id'])) {
                    $locationId = (int) ProductLocation::where('organization_id', $org)->findOrFail((int) $item['location_id'])->id;
                }
                $access->authorizeLocation($user, $locationId);
                $quantity = (int) $item['quantity'];
                $cost = Books::money($item['unit_cost']);

                $adjustment = $approvals->submitStockAdjustment(
                    user: $user, product: $product, variant: $variant, quantity: -$quantity,
                    type: 'correction', reason: 'Purchase return '.$number, notes: null, locationId: $locationId,
                );
                if (! $adjustment instanceof StockAdjustment) {
                    throw new BooksException('Stock adjustments need approval in this organization, so a purchase return cannot take stock out. Switch that approval off, or ask an approver to record the return.');
                }
                $line = Books::money($quantity * $cost);
                $total += $line;
                DB::table('acc_purchase_return_items')->insert([
                    'organization_id' => $org, 'purchase_return_id' => $id, 'product_id' => (int) $product->id,
                    'product_variant_id' => $variant?->id, 'location_id' => $locationId,
                    'name' => (string) $product->name, 'sku' => $variant?->sku ?? $product->sku,
                    'quantity' => $quantity, 'unit_cost' => Books::fmt($cost), 'total' => Books::fmt($line),
                    'stock_adjustment_id' => (int) $adjustment->id,
                ]);
            }
            $total = Books::money($total);
            if ($total <= 0) {
                throw new BooksException('The return has no value. Enter a cost for the items.');
            }

            $voucherId = $this->books->post([
                'type' => 'purchase_return', 'date' => $date, 'narration' => 'Purchase return '.$number,
                'reference' => $number, 'payee' => $supplier->name,
                'source_type' => 'purchase_return', 'source_id' => $id,
                'lines' => [
                    Books::line($this->books->accountId('payable'), $total, 0, 'supplier', (int) $supplier->id),
                    Books::line($this->books->accountId('inventory'), 0, $total),
                ],
            ], (int) $user->id);
            DB::table('acc_purchase_returns')->where('id', $id)->update(['total' => Books::fmt($total), 'voucher_id' => $voucherId]);

            return $id;
        });
    }

    /** Put the stock back and void the voucher. */
    public function voidPurchaseReturn(mixed $user, int $id, ApprovalService $approvals): void
    {
        $org = $this->books->org;
        $return = DB::table('acc_purchase_returns')->where('organization_id', $org)->where('id', $id)->first();
        if (! $return || $return->status !== 'posted') {
            throw new BooksException('That purchase return is not posted.');
        }
        if ($this->books->locked(Books::day($return->date))) {
            throw new BooksException('The books are closed for that date.');
        }

        DB::transaction(function () use ($user, $return, $id, $org, $approvals) {
            foreach (DB::table('acc_purchase_return_items')->where('purchase_return_id', $id)->get() as $item) {
                [$product, $variant] = $this->target((int) $item->product_id, $item->product_variant_id);
                $adjustment = $approvals->submitStockAdjustment(
                    user: $user, product: $product, variant: $variant, quantity: (int) $item->quantity,
                    type: 'correction', reason: 'Purchase return '.$return->number.' cancelled', notes: null,
                    locationId: $item->location_id ? (int) $item->location_id : null,
                );
                if (! $adjustment instanceof StockAdjustment) {
                    throw new BooksException('Stock adjustments need approval in this organization, so the stock cannot be put back from here.');
                }
                DB::table('acc_purchase_return_items')->where('id', $item->id)->update(['void_adjustment_id' => (int) $adjustment->id]);
            }
            if ($return->voucher_id) {
                $this->books->setVoid((int) $return->voucher_id, (int) $user->id, 'Purchase return cancelled.');
            }
            DB::table('acc_purchase_returns')->where('id', $id)->update(['status' => 'void', 'updated_at' => now()]);
        });
    }

    /** @return array{0: Product, 1: ?ProductVariant} */
    private function target(int $productId, mixed $variantId): array
    {
        $org = $this->books->org;
        $product = Product::where('organization_id', $org)->findOrFail($productId);
        $variant = empty($variantId) ? null
            : ProductVariant::where('organization_id', $org)->where('product_id', $product->id)->findOrFail((int) $variantId);
        if ($variant === null && $product->has_variants && $product->variants()->exists()) {
            throw new BooksException('"'.$product->name.'" is sold by variant. Choose the variant.');
        }

        return [$product, $variant];
    }
}
