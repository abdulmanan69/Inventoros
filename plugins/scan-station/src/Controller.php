<?php

declare(strict_types=1);

namespace Plugins\ScanStation;

use App\Models\Inventory\Product;
use App\Models\Inventory\ProductLocation;
use App\Models\Inventory\ProductVariant;
use App\Services\ProductLocationStockService;
use App\Services\ScanLookupService;
use App\Services\WarehouseAccessService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Scan station endpoints. Everything is scoped to the organization the
 * signed-in user is working in, and to the warehouses they may access.
 */
final class Controller
{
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
     * @return array<string, mixed>
     */
    private function product(Product $product, ?ProductVariant $variant, mixed $user): array
    {
        $target = $variant ?? $product;

        return [
            'product' => [
                'id' => $product->id,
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
