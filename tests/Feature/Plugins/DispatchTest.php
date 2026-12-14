<?php

declare(strict_types=1);

namespace Tests\Feature\Plugins;

use App\Enums\OrderStatus;
use App\Models\Customer;
use App\Models\Inventory\Product;
use App\Models\Order\Order;
use App\Models\User;
use App\Services\PluginService;
use App\Support\PluginPageRoutes;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\RefreshDatabaseState;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Route;
use Tests\Feature\Portal\BuildsPortalFixtures;
use Tests\TestCase;

/**
 * The Dispatch plugin: riders, delivery runs, cash on delivery and settlement.
 */
final class DispatchTest extends TestCase
{
    use BuildsPortalFixtures, RefreshDatabase;

    private User $admin;

    /**
     * MySQL commits on CREATE TABLE, which would end the test transaction
     * and leak rows into later tests. There the plugin's tables are created
     * before the transaction starts; elsewhere activation creates them
     * inside it and they roll back with the test.
     */
    protected function beforeRefreshingDatabase(): void
    {
        if (! in_array(DB::connection()->getDriverName(), ['mysql', 'mariadb'], true)) {
            return;
        }
        if (! RefreshDatabaseState::$migrated) {
            $this->migrateDatabases();
            $this->app[Kernel::class]->setArtisan(null);
            RefreshDatabaseState::$migrated = true;
        }
        require_once base_path('plugins/dispatch/src/Tables.php');
        \Plugins\Dispatch\Tables::create();
        // One test posts to the books, so the Accounts tables are needed too.
        require_once base_path('plugins/accounts/src/Tables.php');
        \Plugins\Accounts\Tables::create();
    }

    protected function setUp(): void
    {
        parent::setUp();
        $this->markInstalled();
        Mail::fake();
        $this->admin = $this->makeStaff($this->makeOrganization('Corner Shop'), 'admin@example.test');
        $this->actingAs($this->admin);
        app(PluginService::class)->activatePlugin('dispatch');
        Route::middleware('web')->group(fn () => PluginPageRoutes::register());
        Route::getRoutes()->refreshNameLookups();
    }

    protected function tearDown(): void
    {
        app(PluginService::class)->deactivatePlugin('accounts');
        app(PluginService::class)->deactivatePlugin('dispatch');
        parent::tearDown();
    }

    /** A rider, optionally one who signs in. */
    private function rider(string $name = 'Aslam', ?User $user = null): int
    {
        $this->actingAs($this->admin)
            ->postJson('/p/dispatch/actions/riders', ['name' => $name, 'user_id' => $user?->id])
            ->assertOk();

        return (int) DB::table('dsp_riders')->where('name', $name)->value('id');
    }

    private function order(string $number, int $quantity = 3, array $attributes = []): Order
    {
        $organization = $this->admin->organization;
        $customer = Customer::query()->where('organization_id', $organization->id)->first()
            ?? $this->makeCustomer($organization, 'City Clinic');
        $product = Product::query()->where('organization_id', $organization->id)->first()
            ?? $this->makeProduct($organization, 'SKU-1', 100);

        return $this->makeOrder($customer, $number, OrderStatus::PENDING, [
            ['product' => $product, 'quantity' => $quantity, 'unit_price' => 10],
        ], $attributes);
    }

    /**
     * A run with the given orders.
     *
     * @return array{id: int, stops: array<int, int>}
     */
    private function makeRun(int $riderId, Order ...$orders): array
    {
        $response = $this->actingAs($this->admin)->postJson('/p/dispatch/actions/runs', [
            'date' => now()->toDateString(),
            'rider_id' => $riderId,
            'order_ids' => array_map(fn (Order $order) => $order->id, $orders),
        ])->assertOk();

        return ['id' => (int) $response->json('run.id'), 'stops' => array_column($response->json('stops'), 'id')];
    }

    public function test_the_page_opens_only_for_a_user_who_may_use_it(): void
    {
        $this->get('/p/dispatch')->assertOk();
        $this->getJson('/p/dispatch/data/boot')->assertOk()->assertJsonPath('can.manage', true);

        $member = $this->makeStaffWithPermissions($this->admin->organization, 'member@example.test', ['view_orders']);
        $this->actingAs($member)->get('/p/dispatch')->assertForbidden();
        $this->actingAs($member)->getJson('/p/dispatch/data/boot')->assertForbidden();
    }

    public function test_riders_and_vehicles_are_saved_and_a_user_links_to_one_rider_only(): void
    {
        $user = $this->makeStaffWithPermissions($this->admin->organization, 'rider@example.test', ['dispatch.view', 'dispatch.deliver']);
        $riderId = $this->rider('Aslam', $user);

        $this->postJson('/p/dispatch/actions/riders', ['name' => 'Bilal', 'user_id' => $user->id])
            ->assertStatus(422)->assertJsonValidationErrors('user_id');

        $this->postJson("/p/dispatch/actions/riders/{$riderId}", ['name' => 'Aslam Khan', 'phone' => '0300-1234567', 'user_id' => $user->id])
            ->assertOk()->assertJsonPath('riders.0.name', 'Aslam Khan')->assertJsonPath('riders.0.phone', '0300-1234567');

        $this->postJson('/p/dispatch/actions/vehicles', ['name' => 'Loader', 'plate' => 'LEA-123'])
            ->assertOk()->assertJsonPath('vehicles.0.plate', 'LEA-123');

        // Another organization's user cannot be linked.
        $outsider = $this->makeStaff($this->makeOrganization('Other Shop'), 'other@example.test');
        $this->postJson('/p/dispatch/actions/riders', ['name' => 'Chand', 'user_id' => $outsider->id])
            ->assertStatus(422)->assertJsonValidationErrors('user_id');
    }

    public function test_a_run_takes_waiting_orders_and_an_order_goes_on_one_run_only(): void
    {
        $riderId = $this->rider();
        $first = $this->order('SO-1');
        $second = $this->order('SO-2');
        $this->order('SO-3', 1, ['source' => 'counter']);
        $this->order('SO-4', 1, ['status' => OrderStatus::DELIVERED]);

        $numbers = fn () => array_column($this->getJson('/p/dispatch/data/orders')->assertOk()->json('orders'), 'number');
        $this->assertSame(['SO-1', 'SO-2'], $numbers());

        $response = $this->postJson('/p/dispatch/actions/runs', [
            'date' => now()->toDateString(), 'rider_id' => $riderId, 'order_ids' => [$first->id],
        ])->assertOk();
        $response->assertJsonPath('run.number', 'DR-00001')->assertJsonPath('run.status', 'open')
            ->assertJsonPath('run.stops', 1)->assertJsonPath('stops.0.order.number', 'SO-1')
            ->assertJsonPath('stops.0.order.items.0.quantity', 3);

        $this->assertSame(['SO-2'], $numbers());

        // The same order on a second run is refused, and no empty run is left behind.
        $this->postJson('/p/dispatch/actions/runs', [
            'date' => now()->toDateString(), 'rider_id' => $riderId, 'order_ids' => [$first->id, $second->id],
        ])->assertStatus(422)->assertJsonValidationErrors('order_ids');
        $this->assertSame(1, DB::table('dsp_runs')->count());

        // Taken off the run, it can be picked again.
        $this->postJson('/p/dispatch/actions/stops/'.$response->json('stops.0.id').'/remove')->assertOk()->assertJsonPath('run.stops', 0);
        $this->assertSame(['SO-1', 'SO-2'], $numbers());
    }

    public function test_sending_a_run_out_marks_its_orders_shipped(): void
    {
        $run = $this->makeRun($this->rider(), $first = $this->order('SO-1'), $second = $this->order('SO-2'));

        $this->postJson("/p/dispatch/actions/runs/{$run['id']}/dispatch")->assertOk()->assertJsonPath('run.status', 'out');

        $this->assertSame(OrderStatus::SHIPPED, $first->fresh()->status);
        $this->assertSame(OrderStatus::SHIPPED, $second->fresh()->status);
        $this->assertNotNull($first->fresh()->shipped_at);

        // Once out, it cannot be cancelled or changed.
        $this->postJson("/p/dispatch/actions/runs/{$run['id']}/cancel")->assertStatus(422);
        $this->postJson("/p/dispatch/actions/stops/{$run['stops'][0]}/remove")->assertStatus(422);
    }

    public function test_a_run_that_has_not_gone_out_can_be_cancelled(): void
    {
        $run = $this->makeRun($this->rider(), $order = $this->order('SO-1'));

        $this->postJson("/p/dispatch/actions/runs/{$run['id']}/cancel")->assertOk()->assertJsonPath('run.status', 'cancelled');

        $this->assertSame(OrderStatus::PENDING, $order->fresh()->status);
        $this->getJson('/p/dispatch/data/orders')->assertJsonPath('orders.0.number', 'SO-1');
    }

    public function test_a_delivered_stop_records_the_cash_and_marks_the_order_delivered(): void
    {
        $run = $this->makeRun($this->rider(), $order = $this->order('SO-1'));
        $stop = $run['stops'][0];

        // Nothing can be marked before the run goes out.
        $this->postJson("/p/dispatch/actions/stops/{$stop}/result", ['status' => 'delivered', 'collected' => 30])->assertStatus(422);
        $this->postJson("/p/dispatch/actions/runs/{$run['id']}/dispatch")->assertOk();

        // More cash than the order is worth is refused and nothing is saved.
        $this->postJson("/p/dispatch/actions/stops/{$stop}/result", ['status' => 'delivered', 'collected' => 50])->assertStatus(422);
        $this->assertSame('pending', DB::table('dsp_stops')->where('id', $stop)->value('status'));
        $this->assertSame(OrderStatus::SHIPPED, $order->fresh()->status);
        $this->assertSame(0, $order->payments()->count());

        $this->postJson("/p/dispatch/actions/stops/{$stop}/result", ['status' => 'delivered', 'collected' => 30])
            ->assertOk()
            ->assertJsonPath('stops.0.status', 'delivered')
            ->assertJsonPath('stops.0.collected', '30.00')
            ->assertJsonPath('run.collected', '30.00')
            ->assertJsonPath('run.pending', 0);

        $order = $order->fresh();
        $this->assertSame(OrderStatus::DELIVERED, $order->status);
        $this->assertNotNull($order->delivered_at);
        $payment = $order->payments()->first();
        $this->assertNotNull($payment);
        $this->assertEquals(30.0, (float) $payment->amount);
        $this->assertSame('DR-00001', $payment->reference);
        $this->assertSame((int) $payment->id, (int) DB::table('dsp_stops')->where('id', $stop)->value('payment_id'));

        // A marked stop is final.
        $this->postJson("/p/dispatch/actions/stops/{$stop}/result", ['status' => 'failed', 'note' => 'x'])->assertStatus(422);
        $this->postJson("/p/dispatch/actions/stops/{$stop}/reopen")->assertStatus(422);
    }

    public function test_a_delivery_on_credit_records_no_payment(): void
    {
        $run = $this->makeRun($this->rider(), $order = $this->order('SO-1'));
        $this->postJson("/p/dispatch/actions/runs/{$run['id']}/dispatch")->assertOk();

        $this->postJson("/p/dispatch/actions/stops/{$run['stops'][0]}/result", ['status' => 'delivered'])
            ->assertOk()->assertJsonPath('stops.0.collected', '0.00');

        $this->assertSame(OrderStatus::DELIVERED, $order->fresh()->status);
        $this->assertSame(0, $order->payments()->count());
    }

    public function test_a_failed_stop_needs_a_reason_and_frees_the_order_for_another_run(): void
    {
        $riderId = $this->rider();
        $run = $this->makeRun($riderId, $order = $this->order('SO-1'));
        $stop = $run['stops'][0];
        $this->postJson("/p/dispatch/actions/runs/{$run['id']}/dispatch")->assertOk();

        $this->postJson("/p/dispatch/actions/stops/{$stop}/result", ['status' => 'failed'])
            ->assertStatus(422)->assertJsonValidationErrors('note');

        $this->postJson("/p/dispatch/actions/stops/{$stop}/result", ['status' => 'failed', 'note' => 'Shop closed'])
            ->assertOk()->assertJsonPath('stops.0.status', 'failed')->assertJsonPath('stops.0.note', 'Shop closed')
            ->assertJsonPath('run.failed', 1);

        // The order is still shipped, and it can go out again.
        $this->assertSame(OrderStatus::SHIPPED, $order->fresh()->status);
        $this->getJson('/p/dispatch/data/orders')->assertJsonPath('orders.0.number', 'SO-1');

        // Marked by mistake: it goes back on the list, unless it is already on another run.
        $this->postJson("/p/dispatch/actions/stops/{$stop}/reopen")->assertOk()->assertJsonPath('stops.0.status', 'pending');
        $this->postJson("/p/dispatch/actions/stops/{$stop}/result", ['status' => 'returned', 'note' => 'Refused'])->assertOk();
        $this->makeRun($riderId, $order);
        $this->postJson("/p/dispatch/actions/stops/{$stop}/reopen")->assertStatus(422);
    }

    public function test_a_rider_sees_and_marks_only_their_own_runs(): void
    {
        $organization = $this->admin->organization;
        $user = $this->makeStaffWithPermissions($organization, 'rider@example.test', ['dispatch.view', 'dispatch.deliver']);
        $mine = $this->makeRun($this->rider('Aslam', $user), $order = $this->order('SO-1'));
        $theirs = $this->makeRun($this->rider('Bilal'), $this->order('SO-2'));
        $this->postJson("/p/dispatch/actions/runs/{$mine['id']}/dispatch")->assertOk();
        $this->postJson("/p/dispatch/actions/runs/{$theirs['id']}/dispatch")->assertOk();

        $this->actingAs($user);
        $this->get('/p/dispatch')->assertOk();
        $this->getJson('/p/dispatch/data/boot')->assertOk()->assertJsonPath('can.manage', false)->assertJsonPath('can.deliver', true);
        $runs = $this->getJson('/p/dispatch/data/runs')->assertOk()->json('runs');
        $this->assertSame([$mine['id']], array_column($runs, 'id'));

        $this->getJson("/p/dispatch/data/runs/{$mine['id']}")->assertOk();
        $this->getJson("/p/dispatch/data/runs/{$theirs['id']}")->assertForbidden();
        $this->postJson("/p/dispatch/actions/stops/{$theirs['stops'][0]}/result", ['status' => 'delivered'])->assertForbidden();

        // Planning stays with the office.
        $this->getJson('/p/dispatch/data/orders')->assertForbidden();
        $this->postJson('/p/dispatch/actions/riders', ['name' => 'Me'])->assertForbidden();
        $this->postJson("/p/dispatch/actions/runs/{$mine['id']}/settle", ['cash_handed' => 0])->assertForbidden();

        // The rider records the cash without the core payment permission.
        $this->postJson("/p/dispatch/actions/stops/{$mine['stops'][0]}/result", ['status' => 'delivered', 'collected' => 30])->assertOk();
        $this->assertSame(OrderStatus::DELIVERED, $order->fresh()->status);
        $this->assertSame(1, $order->payments()->count());

        // With view alone, nothing is shown and nothing can be marked.
        $viewer = $this->makeStaffWithPermissions($organization, 'viewer@example.test', ['dispatch.view']);
        $this->actingAs($viewer);
        $this->assertSame([], $this->getJson('/p/dispatch/data/runs')->assertOk()->json('runs'));
        $this->getJson("/p/dispatch/data/runs/{$mine['id']}")->assertForbidden();
    }

    public function test_another_organization_cannot_reach_a_run(): void
    {
        $run = $this->makeRun($this->rider(), $this->order('SO-1'));

        $outsider = $this->makeStaff($this->makeOrganization('Other Shop'), 'other@example.test');
        $this->actingAs($outsider);

        $this->getJson("/p/dispatch/data/runs/{$run['id']}")->assertNotFound();
        $this->postJson("/p/dispatch/actions/runs/{$run['id']}/dispatch")->assertNotFound();
        $this->postJson("/p/dispatch/actions/stops/{$run['stops'][0]}/result", ['status' => 'delivered'])->assertNotFound();
        $this->assertSame([], $this->getJson('/p/dispatch/data/runs')->json('runs'));
    }

    public function test_settling_needs_every_stop_marked_and_a_note_when_the_cash_differs(): void
    {
        $run = $this->makeRun($this->rider(), $this->order('SO-1'), $this->order('SO-2'));
        $this->postJson("/p/dispatch/actions/runs/{$run['id']}/dispatch")->assertOk();
        $this->postJson("/p/dispatch/actions/stops/{$run['stops'][0]}/result", ['status' => 'delivered', 'collected' => 30])->assertOk();

        $this->postJson("/p/dispatch/actions/runs/{$run['id']}/settle", ['cash_handed' => 30])->assertStatus(422);

        $this->postJson("/p/dispatch/actions/stops/{$run['stops'][1]}/result", ['status' => 'failed', 'note' => 'Not home'])->assertOk();

        $this->postJson("/p/dispatch/actions/runs/{$run['id']}/settle", ['cash_handed' => 25])
            ->assertStatus(422)->assertJsonValidationErrors('note');

        $this->postJson("/p/dispatch/actions/runs/{$run['id']}/settle", ['cash_handed' => 25, 'note' => 'Rs 5 short, to recover'])
            ->assertOk()
            ->assertJsonPath('run.status', 'settled')
            ->assertJsonPath('run.collected', '30.00')
            ->assertJsonPath('run.cash_handed', '25.00')
            ->assertJsonPath('run.difference', '-5.00');

        $this->postJson("/p/dispatch/actions/runs/{$run['id']}/settle", ['cash_handed' => 30])->assertStatus(422);
        $this->assertSame([], $this->getJson('/p/dispatch/data/runs')->json('runs'));
        $this->assertCount(1, $this->getJson('/p/dispatch/data/runs?status=settled')->json('runs'));
    }

    public function test_wrong_cash_on_a_delivered_stop_can_be_corrected_until_the_run_is_settled(): void
    {
        $run = $this->makeRun($this->rider(), $order = $this->order('SO-1'), $this->order('SO-2'));
        [$stop, $other] = $run['stops'];
        $this->postJson("/p/dispatch/actions/runs/{$run['id']}/dispatch")->assertOk();
        $this->postJson("/p/dispatch/actions/stops/{$stop}/result", ['status' => 'delivered', 'collected' => 30])->assertOk();

        // Only a delivered stop, a real change and a reason.
        $this->postJson("/p/dispatch/actions/stops/{$other}/correct", ['collected' => 10, 'note' => 'x'])->assertStatus(422);
        $this->postJson("/p/dispatch/actions/stops/{$stop}/correct", ['collected' => 20])->assertStatus(422)->assertJsonValidationErrors('note');
        $this->postJson("/p/dispatch/actions/stops/{$stop}/correct", ['collected' => 30, 'note' => 'Same'])->assertStatus(422);
        $this->postJson("/p/dispatch/actions/stops/{$stop}/correct", ['collected' => 50, 'note' => 'Too much'])->assertStatus(422);
        $this->assertSame(1, $order->payments()->count());

        $this->postJson("/p/dispatch/actions/stops/{$stop}/correct", ['collected' => 20, 'note' => 'Typed 30 by mistake'])
            ->assertOk()->assertJsonPath('stops.0.collected', '20.00')->assertJsonPath('run.collected', '20.00');

        // The old payment is voided, the right one stands, the order stays delivered.
        $payments = $order->payments()->orderBy('id')->get();
        $this->assertCount(2, $payments);
        $this->assertTrue($payments[0]->isVoided());
        $this->assertFalse($payments[1]->isVoided());
        $this->assertEquals(20.0, (float) $payments[1]->amount);
        $this->assertSame((int) $payments[1]->id, (int) DB::table('dsp_stops')->where('id', $stop)->value('payment_id'));
        $this->assertEquals(20.0, (float) $order->fresh()->amount_paid);
        $this->assertSame(OrderStatus::DELIVERED, $order->fresh()->status);

        // Down to nothing: delivered on credit after all.
        $this->postJson("/p/dispatch/actions/stops/{$stop}/correct", ['collected' => 0, 'note' => 'No cash taken'])
            ->assertOk()->assertJsonPath('stops.0.collected', '0.00');
        $this->assertEquals(0.0, (float) $order->fresh()->amount_paid);
        $this->assertNull(DB::table('dsp_stops')->where('id', $stop)->value('payment_id'));

        // After settlement the cash is final.
        $this->postJson("/p/dispatch/actions/stops/{$other}/result", ['status' => 'failed', 'note' => 'Closed'])->assertOk();
        $this->postJson("/p/dispatch/actions/runs/{$run['id']}/settle", ['cash_handed' => 0])->assertOk();
        $this->postJson("/p/dispatch/actions/stops/{$stop}/correct", ['collected' => 5, 'note' => 'Late'])->assertStatus(422);
    }

    public function test_cash_short_goes_on_the_riders_balance_and_is_paid_back(): void
    {
        $riderId = $this->rider();
        $run = $this->makeRun($riderId, $this->order('SO-1'));
        $this->postJson("/p/dispatch/actions/runs/{$run['id']}/dispatch")->assertOk();
        $this->postJson("/p/dispatch/actions/stops/{$run['stops'][0]}/result", ['status' => 'delivered', 'collected' => 30])->assertOk();

        // Nothing owed yet, so nothing to pay.
        $this->getJson('/p/dispatch/data/boot')->assertJsonPath('riders.0.balance', '0.00')->assertJsonPath('accounts', false);
        $this->postJson("/p/dispatch/actions/riders/{$riderId}/payment", ['amount' => 1])->assertStatus(422);

        $this->postJson("/p/dispatch/actions/runs/{$run['id']}/settle", ['cash_handed' => 25, 'note' => 'Lost a note'])->assertOk();
        $this->getJson('/p/dispatch/data/boot')->assertJsonPath('riders.0.balance', '5.00');
        $this->getJson("/p/dispatch/data/riders/{$riderId}/entries")->assertOk()
            ->assertJsonPath('entries.0.kind', 'shortage')->assertJsonPath('entries.0.amount', '5.00')
            ->assertJsonPath('entries.0.run', 'DR-00001')->assertJsonPath('entries.0.posted', false);

        // More than is owed is refused; part and then the rest clear it.
        $this->postJson("/p/dispatch/actions/riders/{$riderId}/payment", ['amount' => 6])->assertStatus(422);
        $this->postJson("/p/dispatch/actions/riders/{$riderId}/payment", ['amount' => 2, 'note' => 'From wages'])
            ->assertOk()->assertJsonPath('riders.0.balance', '3.00')
            ->assertJsonPath('entries.0.kind', 'repayment')->assertJsonPath('entries.0.amount', '-2.00');
        $this->postJson("/p/dispatch/actions/riders/{$riderId}/payment", ['amount' => 3])->assertOk()->assertJsonPath('riders.0.balance', '0.00');
        $this->postJson("/p/dispatch/actions/riders/{$riderId}/payment", ['amount' => 1])->assertStatus(422);

        // Cash over is owed to the rider and is paid out.
        $second = $this->makeRun($riderId, $this->order('SO-2'));
        $this->postJson("/p/dispatch/actions/runs/{$second['id']}/dispatch")->assertOk();
        $this->postJson("/p/dispatch/actions/stops/{$second['stops'][0]}/result", ['status' => 'delivered', 'collected' => 30])->assertOk();
        $this->postJson("/p/dispatch/actions/runs/{$second['id']}/settle", ['cash_handed' => 34, 'note' => 'Own money mixed in'])->assertOk();
        $this->getJson('/p/dispatch/data/boot')->assertJsonPath('riders.0.balance', '-4.00');
        $this->postJson("/p/dispatch/actions/riders/{$riderId}/payment", ['amount' => 4])
            ->assertOk()->assertJsonPath('riders.0.balance', '0.00')->assertJsonPath('entries.0.kind', 'payout');

        // Short, two repayments, over, payout.
        $this->assertSame(5, DB::table('dsp_rider_entries')->count());
    }

    public function test_with_accounts_active_the_riders_balance_is_posted_to_the_books(): void
    {
        app(PluginService::class)->activatePlugin('accounts');
        $organizationId = $this->admin->organization_id;
        $riderId = $this->rider();
        $run = $this->makeRun($riderId, $this->order('SO-1'));
        $this->postJson("/p/dispatch/actions/runs/{$run['id']}/dispatch")->assertOk();
        $this->postJson("/p/dispatch/actions/stops/{$run['stops'][0]}/result", ['status' => 'delivered', 'collected' => 30])->assertOk();
        $this->getJson('/p/dispatch/data/boot')->assertJsonPath('accounts', true);

        $this->postJson("/p/dispatch/actions/runs/{$run['id']}/settle", ['cash_handed' => 25, 'note' => 'Lost a note'])->assertOk();

        $account = fn (string $key) => (int) DB::table('acc_accounts')->where('organization_id', $organizationId)->where('system_key', $key)->value('id');
        $entry = DB::table('dsp_rider_entries')->first();
        $this->assertNotNull($entry->voucher_id);
        $voucher = DB::table('acc_vouchers')->where('id', $entry->voucher_id)->first();
        $this->assertSame('dispatch_rider', $voucher->source_type);
        $this->assertSame('posted', $voucher->status);
        $this->assertEquals(5.0, (float) $voucher->amount);
        $lines = DB::table('acc_lines')->where('voucher_id', $voucher->id)->get()->keyBy('account_id');
        $this->assertEquals(5.0, (float) $lines[$account('advances')]->debit);
        $this->assertEquals(5.0, (float) $lines[$account('cash')]->credit);

        // Paying it back moves the cash the other way.
        $this->postJson("/p/dispatch/actions/riders/{$riderId}/payment", ['amount' => 5])->assertOk()->assertJsonPath('entries.0.posted', true);
        $repaid = DB::table('dsp_rider_entries')->orderByDesc('id')->first();
        $lines = DB::table('acc_lines')->where('voucher_id', $repaid->voucher_id)->get()->keyBy('account_id');
        $this->assertEquals(5.0, (float) $lines[$account('cash')]->debit);
        $this->assertEquals(5.0, (float) $lines[$account('advances')]->credit);
    }

    public function test_a_rider_with_a_run_in_progress_cannot_be_made_inactive(): void
    {
        $riderId = $this->rider();
        $run = $this->makeRun($riderId, $this->order('SO-1'));

        $this->postJson("/p/dispatch/actions/riders/{$riderId}", ['name' => 'Aslam', 'is_active' => false])
            ->assertStatus(422)->assertJsonValidationErrors('is_active');

        $this->postJson("/p/dispatch/actions/runs/{$run['id']}/cancel")->assertOk();
        $this->postJson("/p/dispatch/actions/riders/{$riderId}", ['name' => 'Aslam', 'is_active' => false])->assertOk();

        // An inactive rider gets no new run.
        $this->postJson('/p/dispatch/actions/runs', [
            'date' => now()->toDateString(), 'rider_id' => $riderId, 'order_ids' => [$this->order('SO-2')->id],
        ])->assertStatus(422)->assertJsonValidationErrors('rider_id');
    }

    public function test_the_roles_are_set_up_once_per_organization(): void
    {
        $org = $this->makeOrganization('Second Shop');
        \App\Domains\Organizations\Support\DefaultJobRoles::ensureFor($org->id);
        $permissions = fn (string $name) => json_decode((string) DB::table('roles')
            ->where('organization_id', $org->id)->where('name', $name)->value('permissions'), true);
        $this->assertNotContains('dispatch.manage', $permissions('Warehouse staff'));

        \Plugins\Dispatch\Roles::ensureFor($org->id);

        $this->assertContains('dispatch.manage', $permissions('Warehouse staff'));
        $this->assertContains('dispatch.view', $permissions('Warehouse staff'));
        $this->assertEqualsCanonicalizing(['dispatch.view', 'dispatch.deliver'], $permissions('Rider'));
        $this->assertNotContains('dispatch.view', $permissions('Cashier'));

        // An administrator's later change is never undone.
        DB::table('roles')->where('organization_id', $org->id)->where('name', 'Rider')->delete();
        DB::table('roles')->where('organization_id', $org->id)->where('name', 'Warehouse staff')
            ->update(['permissions' => json_encode(['view_products'])]);
        \Plugins\Dispatch\Roles::ensureFor($org->id);
        \Plugins\Dispatch\Roles::ensureAll();
        $this->assertSame(['view_products'], $permissions('Warehouse staff'));
        $this->assertSame(0, DB::table('roles')->where('organization_id', $org->id)->where('name', 'Rider')->count());
    }

    public function test_a_cheque_at_the_door_is_recorded_on_the_order_but_is_not_cash_to_hand_in(): void
    {
        $run = $this->makeRun($this->rider(), $cash = $this->order('SO-1'), $cheque = $this->order('SO-2'));
        $this->postJson("/p/dispatch/actions/runs/{$run['id']}/dispatch")->assertOk();

        $this->postJson("/p/dispatch/actions/stops/{$run['stops'][0]}/result", ['status' => 'delivered', 'collected' => 30])->assertOk();
        $this->postJson("/p/dispatch/actions/stops/{$run['stops'][1]}/result", [
            'status' => 'delivered', 'collected' => 30, 'method' => 'cheque', 'reference' => 'CHQ 4411',
        ])->assertOk()
            ->assertJsonPath('stops.1.method', 'cheque')
            ->assertJsonPath('run.collected', '60.00')
            ->assertJsonPath('run.cash', '30.00');

        $payment = $cheque->fresh()->payments()->first();
        $this->assertSame('cheque', $payment->method->value);
        $this->assertSame('DR-00001 / CHQ 4411', $payment->reference);
        $this->assertSame('cash', $cash->fresh()->payments()->first()->method->value);

        // Only the cash is expected back: 30 settles with no note and no balance.
        $this->postJson("/p/dispatch/actions/runs/{$run['id']}/settle", ['cash_handed' => 30])
            ->assertOk()->assertJsonPath('run.status', 'settled')->assertJsonPath('run.difference', '0.00');
        $this->assertSame(0, DB::table('dsp_rider_entries')->count());
    }

    public function test_a_run_sent_out_by_mistake_can_be_called_back_until_a_stop_is_marked(): void
    {
        $run = $this->makeRun($this->rider(), $this->order('SO-1'), $this->order('SO-2'));

        // Not out yet: nothing to call back.
        $this->postJson("/p/dispatch/actions/runs/{$run['id']}/recall")->assertStatus(422);
        $this->postJson("/p/dispatch/actions/runs/{$run['id']}/dispatch")->assertOk();

        $this->postJson("/p/dispatch/actions/runs/{$run['id']}/recall")->assertOk()->assertJsonPath('run.status', 'open');
        // Back in loading it can change or be cancelled like any open run.
        $this->postJson("/p/dispatch/actions/stops/{$run['stops'][1]}/remove")->assertOk()->assertJsonPath('run.stops', 1);

        $this->postJson("/p/dispatch/actions/runs/{$run['id']}/dispatch")->assertOk();
        $this->postJson("/p/dispatch/actions/stops/{$run['stops'][0]}/result", ['status' => 'failed', 'note' => 'Closed'])->assertOk();
        $this->postJson("/p/dispatch/actions/runs/{$run['id']}/recall")->assertStatus(422);
    }

    public function test_a_run_that_is_out_can_be_handed_over_to_another_rider(): void
    {
        $first = $this->rider('Aslam');
        $second = $this->rider('Bilal');
        $run = $this->makeRun($first, $this->order('SO-1'), $this->order('SO-2'), $this->order('SO-3'));

        $this->postJson("/p/dispatch/actions/runs/{$run['id']}/handover", ['rider_id' => $second])->assertStatus(422);
        $this->postJson("/p/dispatch/actions/runs/{$run['id']}/dispatch")->assertOk();
        $this->postJson("/p/dispatch/actions/runs/{$run['id']}/handover", ['rider_id' => $first])->assertStatus(422);

        // Nothing marked yet: the same run changes rider.
        $this->postJson("/p/dispatch/actions/runs/{$run['id']}/handover", ['rider_id' => $second])
            ->assertOk()->assertJsonPath('run.rider', 'Bilal')->assertJsonPath('moved', null);
        $this->assertSame(1, DB::table('dsp_runs')->count());

        // One stop done: Bilal keeps it to settle, the rest go to Aslam on a new run.
        $this->postJson("/p/dispatch/actions/stops/{$run['stops'][0]}/result", ['status' => 'delivered', 'collected' => 30])->assertOk();
        $response = $this->postJson("/p/dispatch/actions/runs/{$run['id']}/handover", ['rider_id' => $first])
            ->assertOk()
            ->assertJsonPath('run.rider', 'Bilal')
            ->assertJsonPath('run.stops', 1)
            ->assertJsonPath('run.pending', 0)
            ->assertJsonPath('moved.number', 'DR-00002')
            ->assertJsonPath('moved.stops', 2);

        $newId = (int) $response->json('moved.id');
        $this->getJson("/p/dispatch/data/runs/{$newId}")
            ->assertOk()
            ->assertJsonPath('run.status', 'out')
            ->assertJsonPath('run.rider', 'Aslam')
            ->assertJsonPath('run.pending', 2);
        $this->assertSame($run['id'], (int) DB::table('dsp_runs')->where('id', $newId)->value('taken_from'));

        // Each rider settles their own cash.
        $this->postJson("/p/dispatch/actions/runs/{$run['id']}/settle", ['cash_handed' => 30])->assertOk()->assertJsonPath('run.status', 'settled');
        $this->postJson("/p/dispatch/actions/stops/{$run['stops'][1]}/result", ['status' => 'delivered', 'collected' => 30])
            ->assertOk()->assertJsonPath('run.id', $newId);

        // With every stop marked there is nothing left to hand over.
        $this->postJson("/p/dispatch/actions/stops/{$run['stops'][2]}/result", ['status' => 'failed', 'note' => 'Closed'])->assertOk();
        $this->postJson("/p/dispatch/actions/runs/{$newId}/handover", ['rider_id' => $second])->assertStatus(422);
    }

    public function test_goods_the_customer_did_not_take_become_a_pending_return(): void
    {
        $run = $this->makeRun($this->rider(), $order = $this->order('SO-1'));
        $this->postJson("/p/dispatch/actions/runs/{$run['id']}/dispatch")->assertOk();
        $stop = $run['stops'][0];
        $item = $order->items()->first();

        // Everything refused is a returned stop, not a delivery.
        $this->postJson("/p/dispatch/actions/stops/{$stop}/result", [
            'status' => 'delivered', 'collected' => 0, 'refused' => [['order_item_id' => $item->id, 'quantity' => 3]],
        ])->assertStatus(422);
        // More than was ordered, or a line of another order, is refused.
        $this->postJson("/p/dispatch/actions/stops/{$stop}/result", [
            'status' => 'delivered', 'collected' => 0, 'refused' => [['order_item_id' => $item->id, 'quantity' => 4]],
        ])->assertStatus(422);
        $this->postJson("/p/dispatch/actions/stops/{$stop}/result", [
            'status' => 'delivered', 'collected' => 0, 'refused' => [['order_item_id' => $item->id + 999, 'quantity' => 1]],
        ])->assertStatus(422);
        $this->assertSame('pending', DB::table('dsp_stops')->where('id', $stop)->value('status'));
        $this->assertSame(OrderStatus::SHIPPED, $order->fresh()->status);
        $this->assertSame(0, DB::table('return_orders')->count());

        // Two of three taken and paid for; one comes back.
        $this->postJson("/p/dispatch/actions/stops/{$stop}/result", [
            'status' => 'delivered', 'collected' => 20, 'note' => 'Box damaged',
            'refused' => [['order_item_id' => $item->id, 'quantity' => 1]],
        ])->assertOk()
            ->assertJsonPath('stops.0.status', 'delivered')
            ->assertJsonPath('stops.0.collected', '20.00')
            ->assertJsonPath('stops.0.refused', '1 x '.$item->product_name);

        $this->assertSame(OrderStatus::DELIVERED, $order->fresh()->status);
        $return = DB::table('return_orders')->where('order_id', $order->id)->first();
        $this->assertNotNull($return);
        $this->assertSame('pending', $return->status);
        $this->assertStringContainsString('DR-00001', $return->reason);
        $this->assertSame((int) $return->id, (int) DB::table('dsp_stops')->where('id', $stop)->value('return_id'));
        $line = DB::table('return_order_items')->where('return_order_id', $return->id)->first();
        $this->assertSame(1, (int) $line->quantity);
        $this->assertSame((int) $item->id, (int) $line->order_item_id);

        // Until the goods are back the customer still shows the full balance.
        $this->assertSame('10.00', $order->fresh()->balanceDue());
        $this->getJson("/p/dispatch/data/runs/{$run['id']}")->assertOk()
            ->assertJsonPath('stops.0.return.waiting', true)
            ->assertJsonPath('stops.0.return.value', '10.00');
    }

    public function test_settling_a_run_takes_the_goods_not_taken_back_and_off_the_balance(): void
    {
        $run = $this->makeRun($this->rider(), $order = $this->order('SO-1'));
        $this->postJson("/p/dispatch/actions/runs/{$run['id']}/dispatch")->assertOk();
        $item = $order->items()->first();
        $stock = (int) DB::table('products')->where('id', $item->product_id)->value('stock');

        $this->postJson("/p/dispatch/actions/stops/{$run['stops'][0]}/result", [
            'status' => 'delivered', 'collected' => 20, 'refused' => [['order_item_id' => $item->id, 'quantity' => 1]],
        ])->assertOk();
        $this->assertSame('10.00', $order->fresh()->balanceDue());

        $this->postJson("/p/dispatch/actions/runs/{$run['id']}/settle", ['cash_handed' => 20])->assertOk()
            ->assertJsonPath('stops.0.return.waiting', false)
            ->assertJsonPath('stops.0.order.due', '0.00');

        $return = DB::table('return_orders')->where('order_id', $order->id)->first();
        $this->assertSame('received', $return->status);
        $this->assertSame($stock + 1, (int) DB::table('products')->where('id', $item->product_id)->value('stock'));

        // The credit is on the order, once, and is not cash.
        $credit = DB::table('order_payments')->where('order_id', $order->id)->where('reference', $return->return_number)->get();
        $this->assertCount(1, $credit);
        $this->assertSame('other', $credit[0]->method);
        $this->assertSame('10.00', number_format((float) $credit[0]->amount, 2, '.', ''));
        $this->assertSame('0.00', $order->fresh()->balanceDue());
        $this->assertSame('30.00', number_format((float) $order->fresh()->amount_paid, 2, '.', ''));
    }

    public function test_goods_not_back_yet_stay_a_waiting_return_when_the_run_is_settled(): void
    {
        $run = $this->makeRun($this->rider(), $order = $this->order('SO-1'));
        $this->postJson("/p/dispatch/actions/runs/{$run['id']}/dispatch")->assertOk();
        $item = $order->items()->first();
        $this->postJson("/p/dispatch/actions/stops/{$run['stops'][0]}/result", [
            'status' => 'delivered', 'collected' => 20, 'refused' => [['order_item_id' => $item->id, 'quantity' => 1]],
        ])->assertOk();

        $this->postJson("/p/dispatch/actions/runs/{$run['id']}/settle", ['cash_handed' => 20, 'goods_back' => false])->assertOk()
            ->assertJsonPath('stops.0.return.waiting', true);
        $this->assertSame('pending', DB::table('return_orders')->where('order_id', $order->id)->value('status'));
        $this->assertSame('10.00', $order->fresh()->balanceDue());
    }

    public function test_the_rider_and_the_office_are_told_in_the_bell(): void
    {
        $user = $this->makeStaffWithPermissions($this->admin->organization, 'rider@example.test', ['dispatch.view', 'dispatch.deliver']);
        $run = $this->makeRun($this->rider('Aslam', $user), $this->order('SO-1'));
        $told = fn ($person, string $type) => DB::table('notifications')->where('user_id', $person->id)->where('type', $type)->count();

        // Sent out by the office: the rider hears, the sender does not.
        $this->postJson("/p/dispatch/actions/runs/{$run['id']}/dispatch")->assertOk();
        $this->assertSame(1, $told($user, 'dispatch_run_out'));
        $this->assertSame(0, $told($this->admin, 'dispatch_run_out'));
        $this->assertSame("/p/dispatch#run/{$run['id']}", DB::table('notifications')->where('user_id', $user->id)->value('action_url'));

        // Not delivered by the rider: the office hears, the rider does not.
        $this->actingAs($user)->postJson("/p/dispatch/actions/stops/{$run['stops'][0]}/result", ['status' => 'failed', 'note' => 'Shop closed'])->assertOk();
        $this->assertSame(1, $told($this->admin, 'dispatch_stop_failed'));
        $this->assertSame(0, $told($user, 'dispatch_stop_failed'));

        // Cash short at settling goes to the rider.
        $this->actingAs($this->admin)->postJson("/p/dispatch/actions/runs/{$run['id']}/settle", ['cash_handed' => 0])->assertOk();
        $this->assertSame(0, $told($user, 'dispatch_cash_difference'));
    }

    public function test_stops_can_be_put_in_driving_order_and_a_delivery_keeps_its_proof(): void
    {
        $user = $this->makeStaffWithPermissions($this->admin->organization, 'rider@example.test', ['dispatch.view', 'dispatch.deliver']);
        $run = $this->makeRun($this->rider('Aslam', $user), $this->order('SO-1'), $this->order('SO-2'), $this->order('SO-3'));
        [$a, $b, $c] = $run['stops'];

        $this->postJson("/p/dispatch/actions/stops/{$c}/move", ['direction' => 'up'])
            ->assertOk()->assertJsonPath('stops.1.id', $c)->assertJsonPath('stops.2.id', $b);
        // The first stop cannot go higher; nothing changes.
        $this->postJson("/p/dispatch/actions/stops/{$a}/move", ['direction' => 'up'])->assertOk()->assertJsonPath('stops.0.id', $a);
        $this->postJson("/p/dispatch/actions/stops/{$a}/move", ['direction' => 'sideways'])->assertStatus(422);

        $this->postJson("/p/dispatch/actions/runs/{$run['id']}/dispatch")->assertOk();

        // The rider sorts their own run and marks a stop with proof.
        $this->actingAs($user);
        $this->postJson("/p/dispatch/actions/stops/{$a}/move", ['direction' => 'down'])->assertOk()->assertJsonPath('stops.0.id', $c);
        $this->postJson("/p/dispatch/actions/stops/{$a}/result", [
            'status' => 'delivered', 'collected' => 30, 'received_by' => 'Imran (store keeper)', 'lat' => 31.5204, 'lng' => 74.3587,
        ])->assertOk()
            ->assertJsonPath('stops.1.received_by', 'Imran (store keeper)')
            // The place is for the office, not shown to riders.
            ->assertJsonPath('stops.1.lat', null);

        $this->actingAs($this->admin);
        $detail = $this->getJson("/p/dispatch/data/runs/{$run['id']}")->assertOk();
        $this->assertEqualsWithDelta(31.5204, $detail->json('stops.1.lat'), 0.0001);
        $this->assertEqualsWithDelta(74.3587, $detail->json('stops.1.lng'), 0.0001);

        $this->postJson("/p/dispatch/actions/stops/{$b}/result", ['status' => 'delivered', 'collected' => 30])->assertOk();
        $this->postJson("/p/dispatch/actions/stops/{$c}/result", ['status' => 'delivered', 'collected' => 30])->assertOk();
        $this->postJson("/p/dispatch/actions/runs/{$run['id']}/settle", ['cash_handed' => 90])->assertOk();
        // A finished run keeps its order.
        $this->postJson("/p/dispatch/actions/stops/{$a}/move", ['direction' => 'up'])->assertStatus(422);
    }

    public function test_a_signature_a_customer_note_and_the_days_summary(): void
    {
        $organization = $this->admin->organization;
        $user = $this->makeStaffWithPermissions($organization, 'rider@example.test', ['dispatch.view', 'dispatch.deliver']);
        $run = $this->makeRun($this->rider('Aslam', $user), $order = $this->order('SO-1'), $this->order('SO-2'));
        $other = $this->makeCustomer($organization, 'Far Pharmacy');
        $this->postJson("/p/dispatch/actions/runs/{$run['id']}/dispatch")->assertOk();

        $this->actingAs($user);

        // The rider writes what to know about a customer on their own run.
        $this->postJson("/p/dispatch/actions/customers/{$order->customer_id}/note", ['note' => 'Back gate, after 2 pm'])
            ->assertOk()->assertJsonPath('note', 'Back gate, after 2 pm');
        $this->getJson("/p/dispatch/data/runs/{$run['id']}")->assertOk()
            ->assertJsonPath('stops.0.order.delivery_note', 'Back gate, after 2 pm');
        // Not about a customer they are not delivering to.
        $this->postJson("/p/dispatch/actions/customers/{$other->id}/note", ['note' => 'x'])->assertForbidden();

        // A signature must be a PNG drawn on the phone.
        $this->postJson("/p/dispatch/actions/stops/{$run['stops'][0]}/result", [
            'status' => 'delivered', 'collected' => 30, 'signature' => 'javascript:alert(1)',
        ])->assertStatus(422);
        $png = 'data:image/png;base64,'.base64_encode('not really a picture');
        $this->postJson("/p/dispatch/actions/stops/{$run['stops'][0]}/result", [
            'status' => 'delivered', 'collected' => 30, 'signature' => $png,
        ])->assertOk()->assertJsonPath('stops.0.signed', true)->assertJsonPath('stops.1.signed', false);
        $this->getJson("/p/dispatch/data/stops/{$run['stops'][0]}/signature")->assertOk()->assertJsonPath('signature', $png);

        // The rider's day: one run out, one stop left, 30 in hand.
        $this->getJson('/p/dispatch/data/runs')->assertOk()
            ->assertJsonPath('summary.runs_out', 1)
            ->assertJsonPath('summary.stops_left', 1)
            ->assertJsonPath('summary.stops_done', 1)
            ->assertJsonPath('summary.cash_in_hand', '30.00')
            ->assertJsonPath('summary.balance', '0.00');

        // An empty note clears it; the office may write about any customer.
        $this->actingAs($this->admin);
        $this->postJson("/p/dispatch/actions/customers/{$order->customer_id}/note", ['note' => ''])->assertOk()->assertJsonPath('note', null);
        $this->assertSame(0, DB::table('dsp_customer_notes')->count());
        $this->postJson("/p/dispatch/actions/customers/{$other->id}/note", ['note' => 'Ring twice'])->assertOk();
        $this->postJson('/p/dispatch/actions/customers/999999/note', ['note' => 'x'])->assertNotFound();
    }
}
