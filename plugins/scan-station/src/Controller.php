<?php

declare(strict_types=1);

namespace Plugins\ScanStation;

use App\Domains\Approvals\Services\ApprovalService;
use App\Domains\Catalog\Services\BarcodeService;
use App\Domains\Platform\Exceptions\BusinessRuleException;
use App\Domains\Platform\Models\ActivityLog;
use App\Domains\Purchasing\Models\PurchaseOrder;
use App\Domains\Purchasing\Services\PurchaseOrderService;
use App\Domains\Sales\Models\Order;
use App\Domains\Stock\Models\StockAdjustment;
use App\Domains\Stock\Models\StockAudit;
use App\Domains\Stock\Models\StockAuditItem;
use App\Domains\Stock\Models\StockTransfer;
use App\Domains\Stock\Services\StockAuditReadService;
use App\Domains\Stock\Services\StockAuditService;
use App\Domains\Stock\Services\StockTransferService;
use App\Models\Inventory\Product;
use App\Models\Inventory\ProductLocation;
use App\Models\Inventory\ProductVariant;
use App\Services\ProductLocationStockService;
use App\Services\ScanLookupService;
use App\Services\WarehouseAccessService;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

/**
 * Scan station endpoints. Everything is scoped to the organization the
 * signed-in user is working in, and to the warehouses they may access.
 *
 * Stock never changes here directly: every action goes through the same core
 * service the matching screen uses, so approvals, holds, the ledger and the
 * per-location breakdown behave exactly as they do elsewhere.
 */
final class Controller
{
    /** Adjustment types offered at the station (a subset of the core list). */
    public const ADJUSTMENT_TYPES = ['correction', 'recount', 'damage', 'loss', 'return'];

    /** Command barcodes: scanning one acts like pressing the matching key. */
    public const COMMANDS = [
        'SS:MODE:1' => 'Look up',
        'SS:MODE:2' => 'Move',
        'SS:MODE:3' => 'Adjust',
        'SS:MODE:4' => 'Receive',
        'SS:MODE:5' => 'Count',
        'SS:MODE:6' => 'Pick',
        'SS:FINISH' => 'Finish (F9)',
        'SS:UNDO' => 'Undo (F8)',
        'SS:CLEAR' => 'Clear (Esc)',
    ];

    public function __construct(
        private readonly ScanLookupService $scans,
        private readonly ProductLocationStockService $bins,
        private readonly WarehouseAccessService $access,
    ) {}

    /**
     * Identify a scanned code: a product or variant with its stock per
     * location, or a location with what it holds.
     */
    public function lookup(Request $request): JsonResponse
    {
        $code = trim((string) $request->validate(['code' => 'required|string|max:255'])['code']);
        $user = $request->user();
        $organizationId = (int) $user->organization_id;

        $found = $this->scans->resolve($organizationId, $code);

        if ($found === null) {
            return response()->json(['found' => false, 'code' => $code]);
        }

        if ($found['type'] === 'location') {
            return response()->json(['found' => true, 'code' => $code, 'type' => 'location']
                + $this->location($found['location'], $user));
        }

        return response()->json(['found' => true, 'code' => $code, 'type' => 'product']
            + $this->product($found['product'], $found['variant'], $user));
    }

    /**
     * Move units of one item from one location to another, as a stock
     * transfer that is completed straight away.
     */
    public function move(Request $request, StockTransferService $transfers): JsonResponse
    {
        $user = $request->user();
        $organizationId = (int) $user->organization_id;
        $data = $request->validate([
            'product_id' => 'required|integer',
            'variant_id' => 'nullable|integer',
            'from_location_id' => 'required|integer|different:to_location_id',
            'to_location_id' => 'required|integer',
            'quantity' => 'required|integer|min:1|max:1000000',
        ]);

        [$product, $variant] = $this->target($organizationId, (int) $data['product_id'], $data['variant_id'] ?? null);

        try {
            $transfer = $transfers->create($organizationId, $user, [
                'from_location_id' => (int) $data['from_location_id'],
                'to_location_id' => (int) $data['to_location_id'],
                'notes' => 'Scan station',
                'items' => [[
                    'product_id' => $product->id,
                    'product_variant_id' => $variant?->id,
                    'quantity' => (int) $data['quantity'],
                ]],
            ]);

            if ($transfer->approval_status === StockTransfer::APPROVAL_PENDING) {
                $this->record($user, 'move', $product, "Move of {$data['quantity']} x {$product->sku} sent for approval ({$transfer->transfer_number})");

                return response()->json(['ok' => true, 'pending' => true, 'reference' => $transfer->transfer_number]);
            }

            try {
                $transfers->complete($transfer, $user);
            } catch (\Throwable $e) {
                // Nothing moved: do not leave an open transfer behind.
                try {
                    $transfers->cancel($transfer->fresh(), $user);
                } catch (\Throwable) {
                    // The transfer stays pending and is visible under Stock transfers.
                }
                throw $e;
            }
        } catch (BusinessRuleException|\RuntimeException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }

        $this->record($user, 'move', $product, "Moved {$data['quantity']} x ".($variant?->sku ?? $product->sku)." ({$transfer->transfer_number})");

        return response()->json(['ok' => true, 'pending' => false, 'reference' => $transfer->transfer_number]
            + $this->product($product->fresh(), $variant?->fresh(), $user));
    }

    /**
     * Add or remove units of one item, optionally in one location. Also used
     * to receive goods that have no purchase order (type "receipt").
     */
    public function adjust(Request $request, ApprovalService $approvals): JsonResponse
    {
        $user = $request->user();
        $organizationId = (int) $user->organization_id;
        $data = $request->validate([
            'product_id' => 'required|integer',
            'variant_id' => 'nullable|integer',
            'location_id' => 'nullable|integer',
            'quantity' => 'required|integer|not_in:0|min:-1000000|max:1000000',
            'type' => ['required', Rule::in([...self::ADJUSTMENT_TYPES, 'receipt'])],
            'reason' => 'nullable|string|max:255',
        ]);

        [$product, $variant] = $this->target($organizationId, (int) $data['product_id'], $data['variant_id'] ?? null);

        $locationId = null;
        if (! empty($data['location_id'])) {
            $locationId = (int) ProductLocation::where('organization_id', $organizationId)->findOrFail((int) $data['location_id'])->id;
        }
        $this->access->authorizeLocation($user, $locationId);

        $receipt = $data['type'] === 'receipt';
        if ($receipt && (int) $data['quantity'] < 0) {
            return response()->json(['message' => 'A receipt adds stock; the quantity must be positive.'], 422);
        }

        try {
            $result = $approvals->submitStockAdjustment(
                user: $user,
                product: $product,
                variant: $variant,
                quantity: (int) $data['quantity'],
                type: $receipt ? 'manual' : $data['type'],
                reason: ($data['reason'] ?? null) ?: ($receipt ? 'Received at scan station' : 'Scan station '.$data['type']),
                notes: null,
                locationId: $locationId,
            );
        } catch (BusinessRuleException|\RuntimeException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }

        $pending = ! $result instanceof StockAdjustment;
        $sign = (int) $data['quantity'] > 0 ? '+' : '';
        $this->record($user, $receipt ? 'receive' : 'adjust', $product,
            ($pending ? 'Sent for approval: ' : '').($receipt ? 'Received ' : 'Adjusted ')."{$sign}{$data['quantity']} x ".($variant?->sku ?? $product->sku));

        return response()->json(['ok' => true, 'pending' => $pending]
            + $this->product($product->fresh(), $variant?->fresh(), $user));
    }

    /**
     * Find a purchase order that can receive goods, by its number.
     */
    public function purchaseOrder(Request $request): JsonResponse
    {
        $code = trim((string) $request->validate(['code' => 'required|string|max:255'])['code']);
        $organizationId = (int) $request->user()->organization_id;

        $po = PurchaseOrder::where('organization_id', $organizationId)
            ->whereRaw('LOWER(po_number) = ?', [mb_strtolower($code)])
            ->first();

        if ($po === null) {
            return response()->json(['found' => false, 'code' => $code]);
        }

        return response()->json(['found' => true, 'code' => $code] + $this->purchaseOrderPayload($po));
    }

    /**
     * Receive scanned quantities against a purchase order.
     */
    public function receive(Request $request, PurchaseOrderService $purchaseOrders): JsonResponse
    {
        $user = $request->user();
        $data = $request->validate([
            'purchase_order_id' => 'required|integer',
            'location_id' => 'nullable|integer',
            'items' => 'required|array|min:1|max:500',
            'items.*.id' => 'required|integer',
            'items.*.quantity' => 'required|integer|min:1|max:1000000',
        ]);

        $po = PurchaseOrder::where('organization_id', (int) $user->organization_id)->findOrFail((int) $data['purchase_order_id']);

        $override = null;
        if (! empty($data['location_id'])) {
            $override = (int) ProductLocation::where('organization_id', (int) $user->organization_id)->findOrFail((int) $data['location_id'])->id;
        }

        $items = array_map(fn (array $line) => array_filter([
            'id' => (int) $line['id'],
            'quantity_to_receive' => (int) $line['quantity'],
            'receiving_location_id' => $override,
        ], fn ($value) => $value !== null), $data['items']);

        try {
            $lines = $purchaseOrders->receive($po, $user, $items);
        } catch (BusinessRuleException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }

        if ($lines === 0) {
            return response()->json(['message' => 'Nothing was received: these lines are already complete.'], 422);
        }

        $units = array_sum(array_column($data['items'], 'quantity'));
        $this->record($user, 'receive', $po, "Received {$units} units on {$po->po_number}");

        return response()->json(['ok' => true, 'received_lines' => $lines] + $this->purchaseOrderPayload($po->fresh()));
    }

    /**
     * The stock audits that are being counted now.
     */
    public function audits(Request $request): JsonResponse
    {
        $user = $request->user();
        $query = StockAudit::where('organization_id', (int) $user->organization_id)
            ->where('status', 'in_progress')
            ->orderByDesc('id')
            ->limit(50);
        $this->access->scopeStockAudits($query, $user);

        return response()->json(['audits' => $query->get(['id', 'audit_number', 'name'])
            ->map(fn (StockAudit $audit) => ['id' => $audit->id, 'number' => $audit->audit_number, 'name' => $audit->name])->all()]);
    }

    /**
     * Find the line of an audit that a scanned item belongs to.
     */
    public function countFind(Request $request, StockAuditReadService $read): JsonResponse
    {
        $data = $request->validate([
            'audit_id' => 'required|integer',
            'code' => 'required|string|max:255',
            'location_id' => 'nullable|integer',
        ]);
        $audit = $this->audit($request, (int) $data['audit_id']);

        $found = $read->lookup($audit, trim($data['code']), isset($data['location_id']) ? (int) $data['location_id'] : null, 25);

        return response()->json([
            'found' => (bool) $found['found'],
            'ambiguous' => (bool) ($found['ambiguous'] ?? false),
            'location' => $found['location'] ?? null,
            'items' => array_map(fn (array $item) => [
                'id' => $item['id'],
                'name' => $item['product']['name'] ?? null,
                'sku' => $item['variant']['sku'] ?? $item['product']['sku'] ?? null,
                'variant' => $item['variant']['title'] ?? null,
                'location' => $item['location']['code'] ?? $item['location']['name'] ?? null,
                'location_id' => $item['location']['id'] ?? null,
                'counted' => $item['counted_quantity'] ?? null,
            ], $found['data'] ?? []),
        ]);
    }

    /**
     * Record the counted quantity of one audit line.
     */
    public function count(Request $request, StockAuditService $audits): JsonResponse
    {
        $data = $request->validate([
            'audit_id' => 'required|integer',
            'item_id' => 'required|integer',
            'quantity' => 'required|integer|min:0|max:100000000',
        ]);
        $audit = $this->audit($request, (int) $data['audit_id']);
        $item = StockAuditItem::where('stock_audit_id', $audit->id)->findOrFail((int) $data['item_id']);

        try {
            $item = $audits->recordCount($audit, $item, $request->user(), (int) $data['quantity']);
        } catch (BusinessRuleException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }

        $this->record($request->user(), 'count', $audit, "Counted {$data['quantity']} on {$audit->audit_number}");

        return response()->json(['ok' => true, 'counted' => (int) $item->counted_quantity]);
    }

    /**
     * An order to pick or check, by its number: every line with the bins
     * that hold it, in walking order.
     */
    public function order(Request $request): JsonResponse
    {
        $code = trim((string) $request->validate(['code' => 'required|string|max:255'])['code']);
        $user = $request->user();

        $order = Order::where('organization_id', (int) $user->organization_id)
            ->whereRaw('LOWER(order_number) = ?', [mb_strtolower($code)])
            ->first();

        if ($order === null) {
            return response()->json(['found' => false, 'code' => $code]);
        }

        $lines = $order->items()->orderBy('id')->with(['product', 'variant'])->get()->map(function ($item) use ($user) {
            $target = $item->variant ?? $item->product;
            $bins = $target === null ? collect() : $this->bins->breakdown($target, $user)
                ->filter(fn ($bin) => (int) $bin->quantity > 0)
                ->map(fn ($bin) => ['code' => $bin->location?->code ?: $bin->location?->name, 'quantity' => (int) $bin->quantity])
                ->values();

            return [
                'id' => $item->id,
                'name' => $item->product_name,
                'sku' => $item->sku,
                'codes' => array_values(array_unique(array_filter(array_map(
                    fn ($value) => $value === null ? null : mb_strtolower(trim((string) $value)),
                    [$item->sku, $item->variant?->sku, $item->variant?->barcode, $item->product?->sku, $item->variant === null ? $item->product?->barcode : null],
                )))),
                'product_id' => $item->product_id,
                'variant_id' => $item->product_variant_id,
                'quantity' => (int) $item->quantity,
                'bins' => $bins->all(),
                'bin' => $bins->first()['code'] ?? null,
            ];
        })->sortBy(fn (array $line) => $line['bin'] ?? '~')->values()->all();

        return response()->json([
            'found' => true,
            'code' => $code,
            'order' => [
                'id' => $order->id,
                'number' => $order->order_number,
                'customer' => $order->customer_name,
                'status' => $order->status instanceof \BackedEnum ? $order->status->value : (string) $order->status,
                'url' => route('orders.show', $order->id),
            ],
            'lines' => $lines,
        ]);
    }

    /**
     * Note that an order was picked and checked by scan. Stock is not
     * touched: the order's own workflow already owns that.
     */
    public function orderDone(Request $request): JsonResponse
    {
        $data = $request->validate([
            'order_id' => 'required|integer',
            'units' => 'required|integer|min:0|max:100000000',
            'complete' => 'required|boolean',
        ]);
        $user = $request->user();
        $order = Order::where('organization_id', (int) $user->organization_id)->findOrFail((int) $data['order_id']);

        $this->record($user, 'pick', $order, ($data['complete'] ? 'Picked and checked ' : 'Partly picked ')."{$data['units']} units on {$order->order_number}");

        return response()->json(['ok' => true]);
    }

    /**
     * What this organization did at the station most recently.
     */
    public function history(Request $request): JsonResponse
    {
        $rows = ActivityLog::where('organization_id', (int) $request->user()->organization_id)
            ->where('category', 'scan')
            ->with('user:id,name')
            ->orderByDesc('id')
            ->limit(30)
            ->get();

        return response()->json(['history' => $rows->map(fn (ActivityLog $row) => [
            'id' => $row->id,
            'mode' => str_replace('scan_', '', (string) $row->action),
            'text' => $row->description,
            'user' => $row->user?->name,
            'at' => $row->created_at?->toIso8601String(),
        ])->all()]);
    }

    /**
     * A printable sheet of command barcodes.
     */
    public function commands(BarcodeService $barcodes): Response
    {
        $cards = '';
        foreach (self::COMMANDS as $code => $label) {
            $cards .= '<div class="card"><div class="label">'.e($label).'</div>'
                .$barcodes->generateSVG($code, 2, 70)
                .'<div class="code">'.e($code).'</div></div>';
        }

        $html = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
            .'<title>Scan station command barcodes</title><style>'
            .'body{margin:0;padding:24px;font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#111;background:#fff}'
            .'h1{margin:0 0 4px;font-size:20px}p{margin:0 0 20px;font-size:13px;color:#555}'
            .'.bar{display:flex;gap:8px;margin-bottom:20px}.bar button,.bar a{padding:8px 14px;border:1px solid #bbb;border-radius:6px;background:#fff;color:#111;font:inherit;font-size:13px;text-decoration:none;cursor:pointer}'
            .'.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}'
            .'.card{padding:16px 12px;border:1px dashed #999;border-radius:6px;text-align:center;break-inside:avoid}'
            .'.card svg{max-width:100%;height:70px}.label{margin-bottom:10px;font-size:16px;font-weight:700}.code{margin-top:6px;font:12px ui-monospace,Consolas,monospace;color:#444}'
            .'@page{margin:12mm}@media print{.bar{display:none}body{padding:0}}'
            .'</style></head><body>'
            .'<h1>Scan station command barcodes</h1><p>Print this sheet and keep it at the station. Scanning a command does the same as pressing its key.</p>'
            .'<div class="bar"><button type="button" onclick="window.print()">Print</button><a href="'.e(route('plg.scan-station.index')).'">Back to scan station</a></div>'
            .'<div class="grid">'.$cards.'</div></body></html>';

        return response($html)->header('Content-Type', 'text/html; charset=utf-8');
    }

    /**
     * @return array{0: Product, 1: ProductVariant|null}
     */
    private function target(int $organizationId, int $productId, mixed $variantId): array
    {
        $product = Product::where('organization_id', $organizationId)->findOrFail($productId);
        $variant = empty($variantId) ? null
            : ProductVariant::where('organization_id', $organizationId)->where('product_id', $product->id)->findOrFail((int) $variantId);

        if ($variant === null && $product->has_variants && $product->variants()->exists()) {
            abort(422, 'This product is sold by variant. Scan the variant.');
        }

        return [$product, $variant];
    }

    private function audit(Request $request, int $auditId): StockAudit
    {
        $audit = StockAudit::where('organization_id', (int) $request->user()->organization_id)->findOrFail($auditId);
        $this->access->authorizeStockAudit($request->user(), $audit);

        return $audit;
    }

    /**
     * One history row per finished action.
     */
    private function record(mixed $user, string $mode, Model $subject, string $text): void
    {
        try {
            ActivityLog::create([
                'organization_id' => (int) $user->organization_id,
                'user_id' => $user->id,
                'category' => 'scan',
                'subject_type' => $subject::class,
                'subject_id' => $subject->getKey(),
                'action' => 'scan_'.$mode,
                'description' => mb_substr($text, 0, 250),
            ]);
        } catch (\Throwable) {
            // History is a convenience; the action itself already succeeded.
        }
    }

    /**
     * @return array<string, mixed>
     */
    private function purchaseOrderPayload(PurchaseOrder $po): array
    {
        return [
            'purchase_order' => [
                'id' => $po->id,
                'number' => $po->po_number,
                'status' => (string) $po->status,
                'supplier' => $po->supplier?->name,
                'can_receive' => $po->canReceiveItems(),
                'url' => route('purchase-orders.show', $po->id),
            ],
            'lines' => $po->items()->orderBy('id')->with(['product', 'variant'])->get()->map(fn ($item) => [
                'id' => $item->id,
                'name' => $item->product_name,
                'sku' => $item->sku,
                'codes' => array_values(array_unique(array_filter(array_map(
                    fn ($value) => $value === null ? null : mb_strtolower(trim((string) $value)),
                    [$item->sku, $item->supplier_sku, $item->variant?->sku, $item->variant?->barcode, $item->product?->sku, $item->variant === null ? $item->product?->barcode : null],
                )))),
                'product_id' => $item->product_id,
                'variant_id' => $item->product_variant_id,
                'ordered' => (int) $item->quantity_ordered,
                'received' => (int) $item->quantity_received,
                'remaining' => (int) $item->remaining_quantity,
            ])->all(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function product(Product $product, ?ProductVariant $variant, mixed $user): array
    {
        $target = $variant ?? $product;

        return [
            'product' => [
                'id' => $product->id,
                'variant_id' => $variant?->id,
                'name' => $product->name,
                'sku' => $variant?->sku ?? $product->sku,
                'barcode' => $variant?->barcode ?? $product->barcode,
                'variant' => $variant?->title,
                'stock' => (int) $target->stock,
                'has_variants' => (bool) $product->has_variants && $variant === null,
                'url' => route('products.show', $product->id),
            ],
            'locations' => $this->bins->breakdown($target, $user)
                ->filter(fn ($bin) => (int) $bin->quantity !== 0)
                ->map(fn ($bin) => [
                    'id' => $bin->location_id,
                    'code' => $bin->location?->code,
                    'name' => $bin->location?->name,
                    'warehouse' => $bin->location?->warehouse?->name,
                    'quantity' => (int) $bin->quantity,
                ])->values()->all(),
            // A product that was never put in bins sits at its assigned location.
            'default_location' => $product->location?->name,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function location(ProductLocation $location, mixed $user): array
    {
        if (! $this->access->canAccessLocation($user, $location)) {
            abort(403, 'You do not have access to this location.');
        }

        $products = DB::table('product_location_stocks as s')
            ->join('products as p', 'p.id', '=', 's.product_id')
            ->where('s.organization_id', $location->organization_id)
            ->where('s.location_id', $location->id)
            ->where('s.quantity', '!=', 0)
            ->whereNull('p.deleted_at')
            ->orderBy('p.name')
            ->limit(200)
            ->get(['p.name', 'p.sku', 's.quantity'])
            ->map(fn ($row) => ['name' => $row->name, 'sku' => $row->sku, 'variant' => null, 'quantity' => (int) $row->quantity]);

        $variants = DB::table('variant_location_stocks as s')
            ->join('product_variants as v', 'v.id', '=', 's.product_variant_id')
            ->join('products as p', 'p.id', '=', 'v.product_id')
            ->where('s.organization_id', $location->organization_id)
            ->where('s.location_id', $location->id)
            ->where('s.quantity', '!=', 0)
            ->whereNull('p.deleted_at')
            ->orderBy('p.name')
            ->limit(200)
            ->get(['p.name', 'v.sku', 'v.title', 's.quantity'])
            ->map(fn ($row) => ['name' => $row->name, 'sku' => $row->sku, 'variant' => $row->title, 'quantity' => (int) $row->quantity]);

        return [
            'location' => [
                'id' => $location->id,
                'name' => $location->name,
                'code' => $location->code,
                'warehouse' => $location->warehouse?->name,
                'aisle' => $location->aisle,
                'shelf' => $location->shelf,
                'bin' => $location->bin,
            ],
            'contents' => $products->concat($variants)->sortBy('name')->values()->all(),
        ];
    }
}
