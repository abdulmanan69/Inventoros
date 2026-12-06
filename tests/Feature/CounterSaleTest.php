<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Enums\OrderStatus;
use App\Models\Order\Order;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\Feature\Portal\BuildsPortalFixtures;
use Tests\TestCase;

/**
 * The sales counter: a sale is an order (delivered, stock taken) plus its
 * payment, saved in one request, with a printable receipt.
 */
class CounterSaleTest extends TestCase
{
    use BuildsPortalFixtures, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->markInstalled();
        Mail::fake();
    }

    public function test_a_cash_sale_saves_a_paid_delivered_order_and_returns_the_change(): void
    {
        $org = $this->makeOrganization('Corner Shop');
        $cashier = $this->makeStaff($org, 'cashier@example.test');
        $product = $this->makeProduct($org, 'SKU-1', 10);

        $response = $this->actingAs($cashier)->postJson(route('counter.store'), [
            'payment_method' => 'cash',
            'amount_tendered' => '50.00',
            'items' => [['product_id' => $product->id, 'quantity' => 3, 'unit_price' => '10.00']],
        ]);

        $response->assertCreated()
            ->assertJsonPath('total', '30.00')
            ->assertJsonPath('paid', '30.00')
            ->assertJsonPath('change', '20.00');

        $order = Order::findOrFail($response->json('order_id'));
        $this->assertSame(OrderStatus::DELIVERED, $order->status);
        $this->assertSame('counter', $order->source);
        $this->assertSame('Walk-in customer', $order->customer_name);
        $this->assertSame('30.00', (string) $order->amount_paid);
        $this->assertSame('paid', $order->payment_status->value);
        $this->assertSame(7, (int) $product->fresh()->stock);

        $this->actingAs($cashier)
            ->get($response->json('receipt_url'))
            ->assertOk()
            ->assertSee($order->order_number)
            ->assertSee('Corner Shop')
            ->assertSee('Change');
    }

    public function test_a_card_sale_is_paid_in_full_and_can_name_a_customer(): void
    {
        $org = $this->makeOrganization('Corner Shop');
        $cashier = $this->makeStaff($org, 'cashier@example.test');
        $customer = $this->makeCustomer($org, 'Regular Buyer');
        $product = $this->makeProduct($org, 'SKU-1', 10);

        $response = $this->actingAs($cashier)->postJson(route('counter.store'), [
            'customer_id' => $customer->id,
            'payment_method' => 'card',
            'discount_type' => 'fixed',
            'discount_value' => '5.00',
            'items' => [['product_id' => $product->id, 'quantity' => 2, 'unit_price' => '10.00']],
        ]);

        $response->assertCreated()
            ->assertJsonPath('total', '15.00')
            ->assertJsonPath('paid', '15.00')
            ->assertJsonPath('change', '0.00');

        $order = Order::findOrFail($response->json('order_id'));
        $this->assertSame($customer->id, $order->customer_id);
        $this->assertSame('Regular Buyer', $order->customer_name);
    }

    public function test_cash_short_of_the_total_leaves_the_rest_due(): void
    {
        $org = $this->makeOrganization('Corner Shop');
        $cashier = $this->makeStaff($org, 'cashier@example.test');
        $product = $this->makeProduct($org, 'SKU-1', 10);

        $response = $this->actingAs($cashier)->postJson(route('counter.store'), [
            'payment_method' => 'cash',
            'amount_tendered' => '4.00',
            'items' => [['product_id' => $product->id, 'quantity' => 1, 'unit_price' => '10.00']],
        ]);

        $response->assertCreated()->assertJsonPath('paid', '4.00')->assertJsonPath('change', '0.00');
        $this->assertSame('4.00', (string) Order::findOrFail($response->json('order_id'))->amount_paid);
    }

    public function test_a_sale_of_more_than_is_in_stock_is_refused_and_saves_nothing(): void
    {
        $org = $this->makeOrganization('Corner Shop');
        $cashier = $this->makeStaff($org, 'cashier@example.test');
        $product = $this->makeProduct($org, 'SKU-1', 2);

        $this->actingAs($cashier)->postJson(route('counter.store'), [
            'payment_method' => 'cash',
            'items' => [['product_id' => $product->id, 'quantity' => 3, 'unit_price' => '10.00']],
        ])->assertStatus(422)->assertJsonStructure(['message']);

        $this->assertSame(0, Order::where('organization_id', $org->id)->count());
        $this->assertSame(2, (int) $product->fresh()->stock);
    }

    public function test_the_counter_needs_both_order_and_payment_permissions(): void
    {
        $org = $this->makeOrganization('Corner Shop');
        $product = $this->makeProduct($org, 'SKU-1', 10);
        $payload = [
            'payment_method' => 'cash',
            'items' => [['product_id' => $product->id, 'quantity' => 1, 'unit_price' => '10.00']],
        ];

        $ordersOnly = $this->makeStaffWithPermissions($org, 'orders@example.test', ['create_orders', 'view_orders']);
        $this->actingAs($ordersOnly)->get(route('counter.index'))->assertForbidden();
        $this->actingAs($ordersOnly)->postJson(route('counter.store'), $payload)->assertForbidden();

        $both = $this->makeStaffWithPermissions($org, 'till@example.test', ['create_orders', 'record_payments', 'view_orders']);
        $this->actingAs($both)->get(route('counter.index'))->assertOk();
        $this->actingAs($both)->postJson(route('counter.store'), $payload)->assertCreated();
    }

    public function test_a_receipt_from_another_organization_is_not_found(): void
    {
        $org = $this->makeOrganization('Corner Shop');
        $cashier = $this->makeStaff($org, 'cashier@example.test');
        $product = $this->makeProduct($org, 'SKU-1', 10);
        $orderId = $this->actingAs($cashier)->postJson(route('counter.store'), [
            'payment_method' => 'cash',
            'items' => [['product_id' => $product->id, 'quantity' => 1, 'unit_price' => '10.00']],
        ])->json('order_id');

        $other = $this->makeOrganization('Other Shop');
        $outsider = $this->makeStaff($other, 'outsider@example.test');

        $this->actingAs($outsider)->get(route('counter.receipt', $orderId))->assertNotFound();
    }
}
