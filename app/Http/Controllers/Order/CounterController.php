<?php

declare(strict_types=1);

namespace App\Http\Controllers\Order;

use App\Domains\Approvals\Support\ApprovalSettings;
use App\Domains\Catalog\Models\Product;
use App\Domains\Catalog\Models\ProductVariant;
use App\Domains\Catalog\Services\KitSaleService;
use App\Domains\Catalog\Support\VariantLineValidator;
use App\Domains\Currency\Support\Money;
use App\Domains\Organizations\Models\Organization;
use App\Domains\Platform\Exceptions\BusinessRuleException;
use App\Domains\Sales\Enums\DiscountType;
use App\Domains\Sales\Enums\OrderStatus;
use App\Domains\Sales\Enums\PaymentMethod;
use App\Domains\Sales\Models\Customer;
use App\Domains\Sales\Models\Order;
use App\Domains\Sales\Services\OrderPaymentService;
use App\Domains\Sales\Services\OrderService;
use App\Domains\Stock\Models\Warehouse;
use App\Http\Controllers\Controller;
use Illuminate\Contracts\View\View;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The sales counter: scan items, take payment, print a receipt.
 *
 * A counter sale is an ordinary order created through OrderService (so stock,
 * the ledger and every order invariant are the same as anywhere else),
 * recorded as delivered because the customer leaves with the goods, with its
 * payment recorded through OrderPaymentService in the same request.
 */
class CounterController extends Controller
{
    /** Payment methods a cashier can take at the counter. */
    private const METHODS = [PaymentMethod::CASH, PaymentMethod::CARD, PaymentMethod::BANK_TRANSFER];

    public const WALK_IN = 'Walk-in customer';

    public function __construct(
        private readonly OrderService $orders,
        private readonly OrderPaymentService $payments,
    ) {}

    public function index(Request $request): Response
    {
        $organizationId = (int) $request->user()->organization_id;

        return Inertia::render('Counter/Index', [
            'products' => $this->products($organizationId),
            'customers' => Customer::where('organization_id', $organizationId)
                ->active()
                ->orderBy('name')
                ->limit(1000)
                ->get(['id', 'name'])
                ->map(fn (Customer $customer) => ['id' => $customer->id, 'name' => $customer->name])
                ->all(),
            'currency' => Organization::currencyFor($organizationId),
            'paymentMethods' => array_map(
                fn (PaymentMethod $method) => ['value' => $method->value, 'label' => $method->label()],
                self::METHODS,
            ),
            // A sale is recorded as delivered, which an order awaiting
            // approval cannot be: the counter says so instead of failing.
            'ordersNeedApproval' => ApprovalSettings::forOrganization($organizationId)->ordersEnabled,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $user = $request->user();
        $organizationId = (int) $user->organization_id;

        $validated = $request->validate([
            'customer_id' => ['nullable', 'integer', Rule::exists('customers', 'id')->where('organization_id', $organizationId)->whereNull('deleted_at')],
            'payment_method' => ['required', Rule::in(array_map(fn (PaymentMethod $method) => $method->value, self::METHODS))],
            'amount_tendered' => 'nullable|numeric|decimal:0,2|min:0|max:9999999999',
            'discount_type' => ['nullable', Rule::in(DiscountType::values())],
            'discount_value' => 'nullable|numeric|decimal:0,2|min:0|max:99999999',
            'items' => 'required|array|min:1|max:500',
            'items.*.product_id' => ['required', Rule::exists('products', 'id')->where('organization_id', $organizationId)],
            'items.*.product_variant_id' => ['nullable', Rule::exists('product_variants', 'id')->where('organization_id', $organizationId)],
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.unit_price' => 'required|numeric|decimal:0,2|min:0',
        ]);

        $variantErrors = VariantLineValidator::errors($validated['items'], $organizationId);
        if ($variantErrors !== []) {
            throw ValidationException::withMessages(
                collect($variantErrors)->mapWithKeys(fn ($message, $index) => ["items.{$index}.product_variant_id" => $message])->all()
            );
        }

        // Each line is taxed at its product's own rate; the client sends none.
        $rates = Product::where('organization_id', $organizationId)
            ->whereIn('id', array_column($validated['items'], 'product_id'))
            ->pluck('tax_rate', 'id');
        $items = array_map(fn (array $item) => $item + ['tax_rate' => $rates[$item['product_id']] ?? null], $validated['items']);

        $customer = isset($validated['customer_id']) ? Customer::find($validated['customer_id']) : null;

        try {
            $order = $this->orders->create([
                'customer_id' => $customer?->id,
                'customer_name' => $customer?->name ?? self::WALK_IN,
                'customer_email' => $customer?->email,
                'status' => OrderStatus::DELIVERED->value,
                // No order_date: OrderService dates the sale on the organization's day.
                'discount_type' => $validated['discount_type'] ?? null,
                'discount_value' => $validated['discount_value'] ?? null,
                'warehouse_id' => session('active_warehouse_id')
                    ?? Warehouse::forOrganization($organizationId)->where('is_default', true)->value('id'),
                'items' => $items,
            ], $user, 'counter');
        } catch (BusinessRuleException $e) {
            // Insufficient stock and similar: safe messages meant for the user.
            return response()->json(['message' => $e->getMessage()], 422);
        }

        // Cash handed over may be more than the total (change is given) or
        // less (the rest stays due on the order). Other methods pay in full.
        $total = (string) $order->total;
        $tendered = $validated['amount_tendered'] ?? null;
        $isCash = $validated['payment_method'] === PaymentMethod::CASH->value;
        $paid = $isCash && $tendered !== null ? Money::min($tendered, $total) : $total;
        $change = $isCash && $tendered !== null && Money::compare($tendered, $total) > 0
            ? Money::subtract($tendered, $total)
            : Money::of(0);

        if (Money::compare($paid, 0) > 0) {
            $this->payments->record($order, $user, [
                'amount' => $paid,
                'method' => $validated['payment_method'],
                'notes' => 'Counter sale',
            ]);
        }

        return response()->json([
            'order_id' => $order->id,
            'order_number' => $order->order_number,
            'total' => $total,
            'paid' => $paid,
            'change' => $change,
            'receipt_url' => route('counter.receipt', ['order' => $order->id] + ($isCash && $tendered !== null ? ['tendered' => $tendered] : [])),
            'order_url' => route('orders.show', $order->id),
        ], 201);
    }

    /**
     * A narrow receipt for a thermal printer (also prints on plain paper).
     */
    public function receipt(Request $request, Order $order): View
    {
        if ((int) $order->organization_id !== (int) $request->user()->organization_id) {
            abort(404);
        }

        $order->load(['items', 'payments' => fn ($query) => $query->whereNull('voided_at')->orderBy('id')]);

        $tendered = $request->query('tendered');
        $tendered = is_numeric($tendered) && (float) $tendered >= 0 ? (string) $tendered : null;

        return view('counter.receipt', [
            'order' => $order,
            'organization' => Organization::findOrFail($order->organization_id),
            'tendered' => $tendered,
            'change' => $tendered !== null && Money::compare($tendered, $order->total) > 0
                ? Money::subtract($tendered, $order->total)
                : null,
            'balanceDue' => Money::max(0, Money::subtract($order->total, $order->amount_paid)),
            'cashier' => $request->user()->name,
        ]);
    }

    /**
     * Every sellable product with what the counter needs to match a scan
     * and price a line without another request.
     *
     * @return array<int, array<string, mixed>>
     */
    private function products(int $organizationId): array
    {
        $products = Product::forOrganization($organizationId)
            ->active()
            ->with(['variants' => fn ($query) => $query->where('is_active', true)])
            ->orderBy('name')
            ->get(['id', 'organization_id', 'name', 'sku', 'barcode', 'type', 'price', 'tax_rate', 'stock', 'has_variants']);

        // A kit sells what can be made from its components, not its own stock.
        $kits = $products->where('type', 'kit');
        $makeable = $kits->isEmpty() ? [] : app(KitSaleService::class)->breakdownFor($kits->values());

        return $products
            ->map(fn (Product $product) => [
                'id' => $product->id,
                'name' => $product->name,
                'sku' => $product->sku,
                'barcode' => $product->barcode,
                'price' => $product->price,
                'tax_rate' => $product->tax_rate,
                'stock' => $product->type === 'kit' ? (int) ($makeable[$product->id]['available'] ?? 0) : (int) $product->stock,
                'has_variants' => (bool) $product->has_variants,
                'variants' => $product->has_variants
                    ? $product->variants->map(fn (ProductVariant $variant) => [
                        'id' => $variant->id,
                        'title' => $variant->title,
                        'sku' => $variant->sku,
                        'barcode' => $variant->barcode,
                        'stock' => (int) $variant->stock,
                        'price' => $variant->price ?? $product->price,
                    ])->values()->all()
                    : [],
            ])
            ->values()
            ->all();
    }
}
