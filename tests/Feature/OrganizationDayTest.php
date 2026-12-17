<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Domains\Organizations\Support\OrganizationCalendar;
use App\Models\Inventory\Supplier;
use App\Models\Purchasing\PurchaseOrder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Tests\Feature\Portal\BuildsPortalFixtures;
use Tests\TestCase;

/**
 * A calendar date the app writes by itself (the day goods came in, the day
 * of a counter sale) is the organization's day, not the server's UTC day.
 * Otherwise an evening in New York is dated tomorrow, and the books, which
 * read "today" in the organization's time zone, leave the record out.
 */
class OrganizationDayTest extends TestCase
{
    use BuildsPortalFixtures, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->markInstalled();
        Mail::fake();
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    public function test_today_of_reads_the_day_in_the_organizations_time_zone(): void
    {
        $newYork = $this->makeOrganization('New York Co');
        $newYork->forceFill(['timezone' => 'America/New_York'])->save();
        $karachi = $this->makeOrganization('Karachi Co');
        $karachi->forceFill(['timezone' => 'Asia/Karachi'])->save();

        // 02:00 UTC on the 15th: still the 14th in New York.
        Carbon::setTestNow(Carbon::parse('2026-01-15 02:00:00', 'UTC'));
        $this->assertSame('2026-01-14', OrganizationCalendar::todayOf((int) $newYork->id)->toDateString());
        $this->assertSame('2026-01-15', OrganizationCalendar::todayOf((int) $karachi->id)->toDateString());

        // 21:00 UTC on the 15th: already the 16th in Karachi.
        Carbon::setTestNow(Carbon::parse('2026-01-15 21:00:00', 'UTC'));
        $this->assertSame('2026-01-15', OrganizationCalendar::todayOf((int) $newYork->id)->toDateString());
        $this->assertSame('2026-01-16', OrganizationCalendar::todayOf((int) $karachi->id)->toDateString());
    }

    public function test_goods_received_in_the_evening_are_dated_on_the_organizations_day(): void
    {
        $org = $this->makeOrganization('New York Co');
        $org->forceFill(['timezone' => 'America/New_York'])->save();
        $admin = $this->makeStaff($org, 'admin@example.test');
        $product = $this->makeProduct($org, 'SKU-1', 0);
        $supplier = Supplier::create([
            'organization_id' => $org->id,
            'name' => 'Supplier',
            'email' => 'supplier@example.test',
            'is_active' => true,
        ]);
        $po = PurchaseOrder::create([
            'organization_id' => $org->id,
            'supplier_id' => $supplier->id,
            'created_by' => $admin->id,
            'po_number' => 'PO-1',
            'status' => PurchaseOrder::STATUS_SENT,
            'order_date' => '2026-01-10',
            'subtotal' => 50, 'tax' => 0, 'total' => 50, 'currency' => 'USD',
        ]);
        $item = $po->items()->create([
            'product_id' => $product->id,
            'product_name' => $product->name,
            'sku' => $product->sku,
            'quantity_ordered' => 10,
            'quantity_received' => 0,
            'unit_cost' => 5, 'subtotal' => 50, 'tax' => 0, 'total' => 50,
        ]);

        // 21:00 on 14 January in New York is 02:00 UTC on the 15th.
        Carbon::setTestNow(Carbon::parse('2026-01-15 02:00:00', 'UTC'));

        $this->actingAs($admin)
            ->post(route('purchase-orders.process-receiving', $po), [
                'items' => [['id' => $item->id, 'quantity_to_receive' => 10]],
            ])
            ->assertSessionHasNoErrors();

        $row = DB::table('purchase_orders')->where('id', $po->id)->first();
        $this->assertSame(PurchaseOrder::STATUS_RECEIVED, $row->status);
        $this->assertSame('2026-01-14', substr((string) $row->received_date, 0, 10));
        $this->assertSame(10, (int) $product->fresh()->stock);
    }

    public function test_a_counter_sale_in_the_evening_is_dated_on_the_organizations_day(): void
    {
        $org = $this->makeOrganization('New York Co');
        $org->forceFill(['timezone' => 'America/New_York'])->save();
        $cashier = $this->makeStaff($org, 'cashier@example.test');
        $product = $this->makeProduct($org, 'SKU-1', 10);

        Carbon::setTestNow(Carbon::parse('2026-01-15 02:00:00', 'UTC'));

        $response = $this->actingAs($cashier)->postJson(route('counter.store'), [
            'payment_method' => 'cash',
            'amount_tendered' => '10.00',
            'items' => [['product_id' => $product->id, 'quantity' => 1, 'unit_price' => '10.00']],
        ]);
        $response->assertCreated();

        $orderDate = DB::table('orders')->where('id', $response->json('order_id'))->value('order_date');
        $this->assertSame('2026-01-14', substr((string) $orderDate, 0, 10));
    }
}
