<?php

declare(strict_types=1);

namespace Tests\Feature\Plugins;

use App\Models\Inventory\ProductLocation;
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
}
