<?php

declare(strict_types=1);

namespace Tests\Feature\Plugins;

use App\Domains\Platform\Models\ActivityLog;
use App\Domains\Stock\Models\StockAuditItem;
use App\Domains\Stock\Services\StockAuditService;
use App\Models\Inventory\ProductLocation;
use App\Models\Inventory\Supplier;
use App\Models\Purchasing\PurchaseOrder;
use App\Models\User;
use App\Services\PluginService;
use App\Services\ProductLocationStockService;
use App\Support\PluginPageRoutes;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Route;
use Tests\Feature\Portal\BuildsPortalFixtures;
use Tests\TestCase;

/**
 * The Scan Station plugin: identify a scanned product or location.
 */
final class ScanStationTest extends TestCase
{
    use BuildsPortalFixtures, RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->markInstalled();
        Mail::fake();
        $this->admin = $this->makeStaff($this->makeOrganization('Corner Shop'), 'admin@example.test');
        $this->actingAs($this->admin);
        app(PluginService::class)->activatePlugin('scan-station');
        Route::middleware('web')->group(fn () => PluginPageRoutes::register());
        Route::getRoutes()->refreshNameLookups();
    }

    protected function tearDown(): void
    {
        app(PluginService::class)->deactivatePlugin('scan-station');
        parent::tearDown();
    }

    public function test_the_station_page_opens_for_a_user_who_may_use_it(): void
    {
        $this->get('/p/scan-station')->assertOk();
    }

    public function test_a_scanned_sku_identifies_the_product_with_its_stock(): void
    {
        $product = $this->makeProduct($this->admin->organization, 'SKU-1', 12);

        $this->postJson('/p/scan-station/actions/lookup', ['code' => 'SKU-1'])
            ->assertOk()
            ->assertJsonPath('found', true)
            ->assertJsonPath('type', 'product')
            ->assertJsonPath('product.id', $product->id)
            ->assertJsonPath('product.sku', 'SKU-1')
            ->assertJsonPath('product.stock', 12);
    }

    public function test_a_scanned_location_lists_what_it_holds(): void
    {
        $organization = $this->admin->organization;
        $product = $this->makeProduct($organization, 'SKU-1', 12);
        $location = ProductLocation::create(['organization_id' => $organization->id, 'name' => 'Shelf A', 'code' => 'A-01', 'is_active' => true]);
        app(ProductLocationStockService::class)->receive($product, 5, $location->id);

        $this->postJson('/p/scan-station/actions/lookup', ['code' => 'LOC:A-01'])
            ->assertOk()
            ->assertJsonPath('type', 'location')
            ->assertJsonPath('location.code', 'A-01')
            ->assertJsonPath('contents.0.sku', 'SKU-1')
            ->assertJsonPath('contents.0.quantity', 5);
    }

    public function test_an_unknown_code_is_reported_as_not_found(): void
    {
        $this->postJson('/p/scan-station/actions/lookup', ['code' => 'NOPE-999'])
            ->assertOk()
            ->assertJsonPath('found', false)
            ->assertJsonPath('code', 'NOPE-999');
    }

    public function test_another_organizations_product_is_not_found(): void
    {
        $this->makeProduct($this->makeOrganization('Other Shop'), 'SKU-OTHER', 3);

        $this->postJson('/p/scan-station/actions/lookup', ['code' => 'SKU-OTHER'])
            ->assertOk()
            ->assertJsonPath('found', false);
    }

    public function test_a_member_without_the_permission_is_refused(): void
    {
        $member = $this->makeStaffWithPermissions($this->admin->organization, 'member@example.test', ['view_products']);

        $this->actingAs($member)->postJson('/p/scan-station/actions/lookup', ['code' => 'SKU-1'])->assertForbidden();
        $this->actingAs($member)->get('/p/scan-station')->assertForbidden();
    }

    public function test_warehouse_staff_get_the_station_once_per_organization(): void
    {
        $org = $this->makeOrganization('Second Shop');
        \App\Domains\Organizations\Support\DefaultJobRoles::ensureFor($org->id);
        $permissions = fn (string $name) => json_decode((string) \Illuminate\Support\Facades\DB::table('roles')
            ->where('organization_id', $org->id)->where('name', $name)->value('permissions'), true);
        $this->assertNotContains('scan-station.use', $permissions('Warehouse staff'));

        \Plugins\ScanStation\Roles::ensureFor($org->id);

        $this->assertContains('scan-station.use', $permissions('Warehouse staff'));
        $this->assertContains('view_products', $permissions('Warehouse staff'));
        $this->assertNotContains('scan-station.use', $permissions('Cashier'));

        // An administrator's later change is never undone.
        \Illuminate\Support\Facades\DB::table('roles')->where('organization_id', $org->id)->where('name', 'Warehouse staff')
            ->update(['permissions' => json_encode(['view_products'])]);
        \Plugins\ScanStation\Roles::ensureFor($org->id);
        \Plugins\ScanStation\Roles::ensureAll();
        $this->assertSame(['view_products'], $permissions('Warehouse staff'));
    }

    /**
     * A product with all 12 units in bin A-01, and an empty bin B-01.
     *
     * @return array{0: \App\Models\Inventory\Product, 1: ProductLocation, 2: ProductLocation}
     */
    private function binnedProduct(): array
    {
        $organization = $this->admin->organization;
        $product = $this->makeProduct($organization, 'SKU-1', 12);
        $a = ProductLocation::create(['organization_id' => $organization->id, 'name' => 'Shelf A', 'code' => 'A-01', 'is_active' => true]);
        $b = ProductLocation::create(['organization_id' => $organization->id, 'name' => 'Shelf B', 'code' => 'B-01', 'is_active' => true]);
        app(ProductLocationStockService::class)->receive($product, 12, $a->id);

        return [$product, $a, $b];
    }

    public function test_a_move_takes_units_from_one_location_to_another(): void
    {
        [$product, $a, $b] = $this->binnedProduct();
        $bins = app(ProductLocationStockService::class);

        $this->postJson('/p/scan-station/actions/move', [
            'product_id' => $product->id, 'from_location_id' => $a->id, 'to_location_id' => $b->id, 'quantity' => 5,
        ])->assertOk()->assertJsonPath('ok', true)->assertJsonPath('pending', false);

        $this->assertSame(7, $bins->quantityAt($product->fresh(), $a->id));
        $this->assertSame(5, $bins->quantityAt($product->fresh(), $b->id));
        $this->assertSame(12, (int) $product->fresh()->stock);
        $this->assertSame(1, ActivityLog::where('category', 'scan')->where('action', 'scan_move')->count());
    }

    public function test_a_move_of_more_than_the_location_holds_is_refused(): void
    {
        [$product, $a, $b] = $this->binnedProduct();

        $this->postJson('/p/scan-station/actions/move', [
            'product_id' => $product->id, 'from_location_id' => $a->id, 'to_location_id' => $b->id, 'quantity' => 50,
        ])->assertStatus(422);

        $this->assertSame(12, app(ProductLocationStockService::class)->quantityAt($product->fresh(), $a->id));
    }

    public function test_an_adjustment_changes_the_stock_in_a_location(): void
    {
        [$product, $a] = $this->binnedProduct();

        $this->postJson('/p/scan-station/actions/adjust', [
            'product_id' => $product->id, 'location_id' => $a->id, 'quantity' => -2, 'type' => 'damage',
        ])->assertOk()->assertJsonPath('pending', false)->assertJsonPath('product.stock', 10);

        $this->assertSame(10, (int) $product->fresh()->stock);
        $this->assertSame(10, app(ProductLocationStockService::class)->quantityAt($product->fresh(), $a->id));
    }

    public function test_goods_without_a_purchase_order_are_received_into_a_location(): void
    {
        [$product, , $b] = $this->binnedProduct();

        $this->postJson('/p/scan-station/actions/adjust', [
            'product_id' => $product->id, 'location_id' => $b->id, 'quantity' => 6, 'type' => 'receipt',
        ])->assertOk()->assertJsonPath('product.stock', 18);

        $this->assertSame(6, app(ProductLocationStockService::class)->quantityAt($product->fresh(), $b->id));
    }

    public function test_stock_actions_need_their_own_permissions(): void
    {
        [$product, $a, $b] = $this->binnedProduct();
        $member = $this->makeStaffWithPermissions($this->admin->organization, 'scanner@example.test', ['scan-station.use', 'view_products']);
        $this->actingAs($member);

        $this->postJson('/p/scan-station/actions/lookup', ['code' => 'SKU-1'])->assertOk();
        $this->postJson('/p/scan-station/actions/move', [
            'product_id' => $product->id, 'from_location_id' => $a->id, 'to_location_id' => $b->id, 'quantity' => 1,
        ])->assertForbidden();
        $this->postJson('/p/scan-station/actions/adjust', [
            'product_id' => $product->id, 'quantity' => 1, 'type' => 'correction',
        ])->assertForbidden();
        $this->postJson('/p/scan-station/actions/audits')->assertForbidden();

        $this->assertSame(12, (int) $product->fresh()->stock);
    }

    public function test_a_purchase_order_is_received_by_scan(): void
    {
        $organization = $this->admin->organization;
        $product = $this->makeProduct($organization, 'SKU-PO', 0);
        $supplier = Supplier::create(['organization_id' => $organization->id, 'name' => 'Supplier', 'email' => 'supplier@example.test', 'is_active' => true]);
        $po = PurchaseOrder::create([
            'organization_id' => $organization->id, 'supplier_id' => $supplier->id, 'created_by' => $this->admin->id,
            'po_number' => 'PO-SCAN-1', 'status' => PurchaseOrder::STATUS_SENT, 'order_date' => now()->toDateString(),
            'subtotal' => 50, 'tax' => 0, 'total' => 50, 'currency' => 'USD',
        ]);
        $line = $po->items()->create([
            'product_id' => $product->id, 'product_name' => $product->name, 'sku' => $product->sku,
            'quantity_ordered' => 10, 'quantity_received' => 0, 'unit_cost' => 5, 'subtotal' => 50, 'tax' => 0, 'total' => 50,
        ]);

        $this->postJson('/p/scan-station/actions/purchase-order', ['code' => 'po-scan-1'])
            ->assertOk()
            ->assertJsonPath('found', true)
            ->assertJsonPath('purchase_order.can_receive', true)
            ->assertJsonPath('lines.0.remaining', 10);

        $this->postJson('/p/scan-station/actions/receive', [
            'purchase_order_id' => $po->id, 'items' => [['id' => $line->id, 'quantity' => 4]],
        ])->assertOk()->assertJsonPath('lines.0.remaining', 6);

        $this->assertSame(4, (int) $product->fresh()->stock);
    }

    public function test_an_audit_line_is_counted_by_scan(): void
    {
        [$product, $a] = $this->binnedProduct();
        $audits = app(StockAuditService::class);
        $audit = $audits->create($this->admin->organization_id, $this->admin, [
            'name' => 'Shelf A count', 'audit_type' => 'location', 'warehouse_location_id' => $a->id,
        ]);
        $audits->start($audit, $this->admin);

        $this->postJson('/p/scan-station/actions/audits')
            ->assertOk()
            ->assertJsonPath('audits.0.id', $audit->id);

        $found = $this->postJson('/p/scan-station/actions/count-find', ['audit_id' => $audit->id, 'code' => 'SKU-1'])
            ->assertOk()
            ->assertJsonPath('found', true)
            ->assertJsonPath('items.0.sku', 'SKU-1');

        $this->postJson('/p/scan-station/actions/count', [
            'audit_id' => $audit->id, 'item_id' => $found->json('items.0.id'), 'quantity' => 9,
        ])->assertOk()->assertJsonPath('counted', 9);

        $this->assertSame(9, (int) StockAuditItem::findOrFail($found->json('items.0.id'))->counted_quantity);
        // Counting never changes stock; completing the audit does.
        $this->assertSame(12, (int) $product->fresh()->stock);
    }

    public function test_an_order_is_loaded_for_picking_and_its_check_is_recorded_once(): void
    {
        [$product] = $this->binnedProduct();
        $customer = $this->makeCustomer($this->admin->organization, 'Buyer');
        $order = $this->makeOrder($customer, 'ORD-SCAN-1', lines: [['product' => $product, 'quantity' => 3]]);

        $this->postJson('/p/scan-station/actions/order', ['code' => 'ord-scan-1'])
            ->assertOk()
            ->assertJsonPath('found', true)
            ->assertJsonPath('order.number', 'ORD-SCAN-1')
            ->assertJsonPath('lines.0.quantity', 3)
            ->assertJsonPath('lines.0.bin', 'A-01')
            ->assertJsonPath('lines.0.codes.0', 'sku-1');

        $this->postJson('/p/scan-station/actions/order-done', ['order_id' => $order->id, 'units' => 3, 'complete' => true])->assertOk();

        $this->postJson('/p/scan-station/actions/history')
            ->assertOk()
            ->assertJsonCount(1, 'history')
            ->assertJsonPath('history.0.mode', 'pick');
        $this->assertSame(12, (int) $product->fresh()->stock);
    }

    public function test_another_organizations_order_is_not_found(): void
    {
        $other = $this->makeOrganization('Other Shop');
        $this->makeOrder($this->makeCustomer($other, 'Their buyer'), 'ORD-OTHER-1');

        $this->postJson('/p/scan-station/actions/order', ['code' => 'ORD-OTHER-1'])
            ->assertOk()
            ->assertJsonPath('found', false);
    }

    public function test_the_command_barcode_sheet_opens(): void
    {
        $this->get('/p/scan-station/actions/commands')
            ->assertOk()
            ->assertSee('SS:FINISH')
            ->assertSee('<svg', false);
    }
}
