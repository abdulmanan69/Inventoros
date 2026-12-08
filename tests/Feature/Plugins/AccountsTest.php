<?php

declare(strict_types=1);

namespace Tests\Feature\Plugins;

use App\Domains\Sales\Enums\OrderStatus;
use App\Domains\Sales\Models\OrderPayment;
use App\Models\Inventory\Supplier;
use App\Models\Purchasing\PurchaseOrder;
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
 * The Accounts plugin: double-entry vouchers, automatic postings from the
 * warehouse, registers and the statements built on them.
 */
final class AccountsTest extends TestCase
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
        app(PluginService::class)->activatePlugin('accounts');
        Route::middleware('web')->group(fn () => PluginPageRoutes::register());
        Route::getRoutes()->refreshNameLookups();
    }

    protected function tearDown(): void
    {
        app(PluginService::class)->deactivatePlugin('accounts');
        parent::tearDown();
    }

    /** Account id by system key or code, read from the boot payload. */
    private function account(string $keyOrCode): int
    {
        foreach ($this->getJson('/p/accounts/data/boot')->assertOk()->json('accounts') as $account) {
            if ($account['system_key'] === $keyOrCode || $account['code'] === $keyOrCode) {
                return (int) $account['id'];
            }
        }
        $this->fail("No account {$keyOrCode}");
    }

    private function balance(string $keyOrCode): float
    {
        foreach ($this->getJson('/p/accounts/data/boot')->json('accounts') as $account) {
            if ($account['system_key'] === $keyOrCode || $account['code'] === $keyOrCode) {
                return (float) $account['balance'];
            }
        }
        $this->fail("No account {$keyOrCode}");
    }

    private function assertMoney(float $expected, mixed $actual, string $message = ''): void
    {
        $this->assertEqualsWithDelta($expected, (float) $actual, 0.001, $message);
    }

    private function journal(array $lines, array $extra = []): \Illuminate\Testing\TestResponse
    {
        return $this->postJson('/p/accounts/actions/vouchers', $extra + [
            'type' => 'journal', 'date' => now()->toDateString(), 'narration' => 'Test', 'lines' => $lines,
        ]);
    }

    private function sync(): void
    {
        $this->postJson('/p/accounts/actions/sync')->assertOk()->assertJsonPath('ok', true);
    }

    public function test_the_page_opens_and_a_default_chart_is_made(): void
    {
        $this->get('/p/accounts')->assertOk();

        $accounts = $this->getJson('/p/accounts/data/boot')->assertOk()->json('accounts');
        $keys = array_filter(array_column($accounts, 'system_key'));

        foreach (['cash', 'bank', 'receivable', 'payable', 'inventory', 'sales', 'cogs', 'opening'] as $key) {
            $this->assertContains($key, $keys);
        }
        // Loading again does not add the chart twice.
        $this->assertCount(count($accounts), $this->getJson('/p/accounts/data/boot')->json('accounts'));
    }

    public function test_a_balanced_journal_posts_and_an_unbalanced_one_is_refused(): void
    {
        $cash = $this->account('cash');
        $capital = $this->account('capital');

        $this->journal([
            ['account_id' => $cash, 'debit' => 5000, 'credit' => 0],
            ['account_id' => $capital, 'debit' => 0, 'credit' => 5000],
        ])->assertOk()->assertJsonPath('voucher.number', 'JV-00001');

        $this->journal([
            ['account_id' => $cash, 'debit' => 100, 'credit' => 0],
            ['account_id' => $capital, 'debit' => 0, 'credit' => 90],
        ])->assertStatus(422);

        $this->assertMoney(5000, $this->balance('cash'));
        $trial = $this->getJson('/p/accounts/data/report/trial-balance')->assertOk()->json();
        $this->assertMoney(5000, $trial['totals']['closing_debit']);
        $this->assertMoney(5000, $trial['totals']['closing_credit']);
    }

    public function test_an_expense_paid_in_cash_shows_in_profit_and_loss(): void
    {
        $cash = $this->account('cash');
        $rent = $this->account('6100');

        $this->postJson('/p/accounts/actions/vouchers', [
            'type' => 'expense', 'date' => now()->toDateString(), 'payee' => 'Landlord',
            'lines' => [
                ['account_id' => $rent, 'debit' => 1200, 'credit' => 0],
                ['account_id' => $cash, 'debit' => 0, 'credit' => 1200],
            ],
        ])->assertOk()->assertJsonPath('voucher.number', 'EXP-00001');

        // A cash payment that never touches a cash account is refused.
        $this->postJson('/p/accounts/actions/vouchers', [
            'type' => 'cash_payment', 'date' => now()->toDateString(),
            'lines' => [
                ['account_id' => $rent, 'debit' => 10, 'credit' => 0],
                ['account_id' => $this->account('bank'), 'debit' => 0, 'credit' => 10],
            ],
        ])->assertStatus(422);

        $report = $this->getJson('/p/accounts/data/report/profit-loss')->assertOk()->json();
        $this->assertMoney(1200, $report['total_expenses']);
        $this->assertMoney(-1200, $report['net_profit']);
        $this->assertMoney(-1200, $this->balance('cash'));
    }

    public function test_a_sale_and_its_payment_post_themselves(): void
    {
        $organization = $this->admin->organization;
        $product = $this->makeProduct($organization, 'SKU-SALE', 50);
        $customer = $this->makeCustomer($organization, 'Regular Buyer');
        $order = $this->makeOrder($customer, 'ORD-ACC-1', lines: [['product' => $product, 'quantity' => 3]]);
        DB::table('order_items')->where('order_id', $order->id)->update(['unit_cost' => 4]);

        do_action('order_created', $order, $this->admin);

        $this->assertMoney(30, $this->balance('receivable'));
        $this->assertMoney(-30, $this->balance('sales'));
        $this->assertMoney(12, $this->balance('cogs'));
        $this->assertMoney(-12, $this->balance('inventory'));

        $owed = $this->getJson('/p/accounts/data/report/receivables')->assertOk()->json();
        $this->assertSame('Regular Buyer', $owed['rows'][0]['name']);
        $this->assertMoney(30, $owed['rows'][0]['balance']);

        $payment = OrderPayment::create([
            'organization_id' => $organization->id, 'order_id' => $order->id, 'user_id' => $this->admin->id,
            'type' => 'payment', 'amount' => 30, 'method' => 'cash', 'paid_at' => now(),
        ]);
        do_action('payment_recorded', $payment, $order, $this->admin);

        $this->assertMoney(0, $this->balance('receivable'));
        $this->assertMoney(30, $this->balance('cash'));

        // Running the catch-up again changes nothing.
        $this->sync();
        $this->sync();
        $this->assertMoney(30, $this->balance('cash'));
        $this->assertSame(1, DB::table('acc_vouchers')->where('type', 'sales')->count());
        $this->assertSame(1, DB::table('acc_vouchers')->where('type', 'receipt')->count());
    }

    public function test_a_cancelled_sale_voids_its_voucher(): void
    {
        $organization = $this->admin->organization;
        $product = $this->makeProduct($organization, 'SKU-CANCEL', 50);
        $order = $this->makeOrder($this->makeCustomer($organization, 'Buyer'), 'ORD-ACC-2', lines: [['product' => $product, 'quantity' => 2]]);
        $this->sync();
        $this->assertMoney(20, $this->balance('receivable'));

        DB::table('orders')->where('id', $order->id)->update(['status' => OrderStatus::CANCELLED->value]);
        $this->sync();

        $this->assertMoney(0, $this->balance('receivable'));
        $this->assertSame('void', DB::table('acc_vouchers')->where('source_type', 'order')->value('status'));
    }

    public function test_goods_received_on_a_purchase_order_raise_inventory_and_payables(): void
    {
        $organization = $this->admin->organization;
        $product = $this->makeProduct($organization, 'SKU-PO', 0);
        $supplier = Supplier::create(['organization_id' => $organization->id, 'name' => 'Wholesaler', 'email' => 'w@example.test', 'is_active' => true]);
        $po = PurchaseOrder::create([
            'organization_id' => $organization->id, 'supplier_id' => $supplier->id, 'created_by' => $this->admin->id,
            'po_number' => 'PO-ACC-1', 'status' => PurchaseOrder::STATUS_PARTIAL, 'order_date' => now()->toDateString(),
            'subtotal' => 50, 'tax' => 0, 'total' => 50, 'currency' => 'USD',
        ]);
        $po->items()->create([
            'product_id' => $product->id, 'product_name' => $product->name, 'sku' => $product->sku,
            'quantity_ordered' => 10, 'quantity_received' => 4, 'unit_cost' => 5, 'subtotal' => 50, 'tax' => 0, 'total' => 50,
        ]);

        $this->sync();

        $this->assertMoney(20, $this->balance('inventory'));
        $this->assertMoney(-20, $this->balance('payable'));
        $owed = $this->getJson('/p/accounts/data/report/payables')->assertOk()->json();
        $this->assertSame('Wholesaler', $owed['rows'][0]['name']);
        $this->assertMoney(20, $owed['rows'][0]['balance']);

        $purchases = $this->getJson('/p/accounts/data/report/purchases')->assertOk()->json();
        $this->assertMoney(20, $purchases['net']);
    }

    public function test_a_purchase_return_takes_stock_out_and_can_be_cancelled(): void
    {
        $organization = $this->admin->organization;
        $product = $this->makeProduct($organization, 'SKU-PR', 10);
        $product->forceFill(['purchase_price' => 5])->save();
        $supplier = Supplier::create(['organization_id' => $organization->id, 'name' => 'Wholesaler', 'email' => 'w@example.test', 'is_active' => true]);

        $found = $this->getJson('/p/accounts/data/products?q=SKU-PR')->assertOk()->json();
        $this->assertSame($product->id, $found[0]['product_id']);

        $returns = $this->postJson('/p/accounts/actions/purchase-returns', [
            'supplier_id' => $supplier->id, 'date' => now()->toDateString(),
            'items' => [['product_id' => $product->id, 'quantity' => 4, 'unit_cost' => 5]],
        ])->assertOk()->json('returns');

        $this->assertSame(6, (int) $product->fresh()->stock);
        $this->assertMoney(20, $returns[0]['total']);
        $this->assertMoney(20, $this->balance('payable'));
        $this->assertMoney(-20, $this->balance('inventory'));

        // The stock adjustment behind the return is not posted a second time.
        $this->sync();
        $this->assertSame(0, DB::table('acc_vouchers')->where('type', 'stock')->count());
        $this->assertMoney(-20, $this->balance('inventory'));

        $this->postJson('/p/accounts/actions/purchase-returns/'.$returns[0]['id'].'/void')
            ->assertOk()->assertJsonPath('returns.0.status', 'void');
        $this->sync();

        $this->assertSame(10, (int) $product->fresh()->stock);
        $this->assertMoney(0, $this->balance('payable'));
        $this->assertMoney(0, $this->balance('inventory'));
    }

    public function test_a_damage_write_off_is_posted_at_cost(): void
    {
        $product = $this->makeProduct($this->admin->organization, 'SKU-DMG', 10);
        $product->forceFill(['purchase_price' => 7])->save();

        app(\App\Domains\Approvals\Services\ApprovalService::class)->submitStockAdjustment(
            user: $this->admin, product: $product, variant: null, quantity: -2, type: 'damage', reason: 'Broken in store',
        );
        $this->sync();

        $this->assertMoney(-14, $this->balance('inventory'));
        $this->assertMoney(14, $this->balance('stock_adjustments'));

        // Opening stock is equity, not profit.
        DB::table('stock_adjustments')->where('product_id', $product->id)->update(['type' => 'opening_stock']);
        $this->sync();
        $this->assertMoney(0, $this->balance('stock_adjustments'));
        $this->assertMoney(14, $this->balance('opening'));
    }

    public function test_an_asset_is_bought_and_depreciated(): void
    {
        $this->postJson('/p/accounts/actions/assets', [
            'name' => 'Delivery bike', 'account_id' => $this->account('1520'),
            'paid_from_account_id' => $this->account('cash'),
            'purchased_on' => now()->subMonths(3)->subDay()->toDateString(),
            'cost' => 1200, 'salvage' => 0, 'life_months' => 12,
        ])->assertOk()->assertJsonPath('assets.0.name', 'Delivery bike');

        $this->assertMoney(1200, $this->balance('1520'));
        $this->assertMoney(-1200, $this->balance('cash'));

        $run = $this->postJson('/p/accounts/actions/depreciation', ['through' => now()->toDateString()])->assertOk()->json();
        $this->assertTrue($run['posted']);
        $this->assertMoney(300, $run['amount']);
        $this->assertMoney(900, $run['assets_list'][0]['book_value']);
        $this->assertMoney(300, $this->balance('depreciation'));

        // A second run for the same date has nothing left to post.
        $this->postJson('/p/accounts/actions/depreciation', ['through' => now()->toDateString()])
            ->assertOk()->assertJsonPath('posted', false);
    }

    public function test_a_salary_recovers_an_advance(): void
    {
        $employee = $this->postJson('/p/accounts/actions/employees', ['name' => 'Bilal', 'salary' => 1000])
            ->assertOk()->json('employees.0');
        $cash = $this->account('cash');

        $this->postJson('/p/accounts/actions/vouchers', [
            'type' => 'cash_payment', 'date' => now()->toDateString(), 'payee' => 'Bilal',
            'lines' => [
                ['account_id' => $this->account('advances'), 'debit' => 200, 'credit' => 0, 'party_type' => 'employee', 'party_id' => $employee['id']],
                ['account_id' => $cash, 'debit' => 0, 'credit' => 200],
            ],
        ])->assertOk();
        $this->assertMoney(200, $this->getJson('/p/accounts/data/employees')->json('0.advance'));

        $this->postJson('/p/accounts/actions/salary', [
            'employee_id' => $employee['id'], 'month' => now()->format('Y-m'), 'date' => now()->toDateString(),
            'amount' => 1000, 'deduct_advance' => 200, 'account_id' => $cash,
        ])->assertOk()->assertJsonPath('voucher.number', 'SAL-00001');

        $this->assertMoney(0, $this->getJson('/p/accounts/data/employees')->json('0.advance'));
        $this->assertMoney(1000, $this->balance('salaries'));
        $this->assertMoney(-1000, $this->balance('cash'));

        $ledger = $this->getJson('/p/accounts/data/report/party-ledger?party_type=employee&party_id='.$employee['id'])->assertOk()->json();
        $this->assertCount(3, $ledger['rows']);
    }

    public function test_the_balance_sheet_balances_and_cash_book_runs(): void
    {
        $cash = $this->account('cash');
        $this->journal([
            ['account_id' => $cash, 'debit' => 5000, 'credit' => 0],
            ['account_id' => $this->account('capital'), 'debit' => 0, 'credit' => 5000],
        ])->assertOk();
        $this->postJson('/p/accounts/actions/vouchers', [
            'type' => 'expense', 'date' => now()->toDateString(),
            'lines' => [
                ['account_id' => $this->account('6200'), 'debit' => 300, 'credit' => 0],
                ['account_id' => $cash, 'debit' => 0, 'credit' => 300],
            ],
        ])->assertOk();

        $sheet = $this->getJson('/p/accounts/data/report/balance-sheet')->assertOk()->json();
        $this->assertTrue($sheet['balanced']);
        $this->assertMoney(4700, $sheet['total_assets']);
        $this->assertMoney(4700, $sheet['total_equity']);

        $book = $this->getJson('/p/accounts/data/report/ledger?account_id='.$cash)->assertOk()->json();
        $this->assertCount(2, $book['rows']);
        $this->assertMoney(4700, $book['closing']);

        $summary = $this->getJson('/p/accounts/data/report/cash-bank')->assertOk()->json();
        $this->assertMoney(4700, $summary['days'][0]['closing']);

        foreach (['income', 'expenses', 'sales', 'tax', 'day-book'] as $report) {
            $this->getJson('/p/accounts/data/report/'.$report)->assertOk();
        }
        $this->assertMoney(4700, $this->getJson('/p/accounts/data/dashboard')->assertOk()->json('cash'));
    }

    public function test_a_voucher_can_be_voided_and_closed_books_refuse_entries(): void
    {
        $lines = [
            ['account_id' => $this->account('cash'), 'debit' => 100, 'credit' => 0],
            ['account_id' => $this->account('capital'), 'debit' => 0, 'credit' => 100],
        ];
        $id = $this->journal($lines)->assertOk()->json('voucher.id');

        $this->postJson("/p/accounts/actions/vouchers/{$id}/void", ['reason' => 'Entered twice'])
            ->assertOk()->assertJsonPath('voucher.status', 'void');
        $this->assertMoney(0, $this->balance('cash'));
        $this->postJson("/p/accounts/actions/vouchers/{$id}/void", ['reason' => 'Again'])->assertStatus(422);

        $this->postJson('/p/accounts/actions/settings', ['lock_date' => now()->toDateString()])
            ->assertOk()->assertJsonPath('settings.lock_date', now()->toDateString());
        $this->journal($lines)->assertStatus(422);
        $this->journal($lines, ['date' => now()->addDay()->toDateString()])->assertOk();
    }

    public function test_opening_stock_matches_inventory_to_stock_value(): void
    {
        $product = $this->makeProduct($this->admin->organization, 'SKU-OPEN', 10);
        $product->forceFill(['purchase_price' => 6])->save();

        $this->postJson('/p/accounts/actions/opening-stock')->assertOk()->assertJsonPath('posted', true);
        $this->assertMoney(60, $this->balance('inventory'));
        $this->assertMoney(-60, $this->balance('opening'));

        $this->postJson('/p/accounts/actions/opening-stock')->assertOk()->assertJsonPath('posted', false);
    }

    public function test_accounts_can_be_added_and_used_ones_cannot_be_deleted(): void
    {
        $accounts = $this->postJson('/p/accounts/actions/accounts', [
            'code' => '1011', 'name' => 'HBL current account', 'type' => 'asset', 'kind' => 'bank',
            'bank_name' => 'HBL', 'account_number' => 'PK00HABB0000',
        ])->assertOk()->json('accounts');
        $bank = collect($accounts)->firstWhere('code', '1011');
        $this->assertSame('bank', $bank['kind']);

        $this->postJson('/p/accounts/actions/accounts', ['code' => '1011', 'name' => 'Again', 'type' => 'asset'])->assertStatus(422);

        $this->postJson('/p/accounts/actions/vouchers', [
            'type' => 'bank_receipt', 'date' => now()->toDateString(),
            'lines' => [
                ['account_id' => $bank['id'], 'debit' => 50, 'credit' => 0],
                ['account_id' => $this->account('other_income'), 'debit' => 0, 'credit' => 50],
            ],
        ])->assertOk()->assertJsonPath('voucher.number', 'BRV-00001');

        $this->postJson('/p/accounts/actions/accounts/'.$bank['id'].'/delete')->assertStatus(422);
        $this->postJson('/p/accounts/actions/accounts/'.$this->account('cash').'/delete')->assertStatus(422);
        $this->postJson('/p/accounts/actions/accounts/'.$this->account('6700').'/delete')->assertOk();
    }

    public function test_permissions_separate_reading_posting_and_managing(): void
    {
        $lines = [
            ['account_id' => $this->account('cash'), 'debit' => 100, 'credit' => 0],
            ['account_id' => $this->account('capital'), 'debit' => 0, 'credit' => 100],
        ];
        $organization = $this->admin->organization;

        $outsider = $this->makeStaffWithPermissions($organization, 'outsider@example.test', ['view_products']);
        $this->actingAs($outsider)->get('/p/accounts')->assertForbidden();
        $this->actingAs($outsider)->getJson('/p/accounts/data/boot')->assertForbidden();

        $reader = $this->makeStaffWithPermissions($organization, 'reader@example.test', ['accounts.view']);
        $this->actingAs($reader)->getJson('/p/accounts/data/report/trial-balance')->assertOk();
        $this->actingAs($reader)->postJson('/p/accounts/actions/vouchers', ['type' => 'journal', 'date' => now()->toDateString(), 'lines' => $lines])->assertForbidden();

        $clerk = $this->makeStaffWithPermissions($organization, 'clerk@example.test', ['accounts.view', 'accounts.post']);
        $id = $this->actingAs($clerk)->postJson('/p/accounts/actions/vouchers', ['type' => 'journal', 'date' => now()->toDateString(), 'lines' => $lines])
            ->assertOk()->json('voucher.id');
        $this->actingAs($clerk)->postJson("/p/accounts/actions/vouchers/{$id}/void", ['reason' => 'No'])->assertForbidden();
        $this->actingAs($clerk)->postJson('/p/accounts/actions/settings', ['lock_date' => null])->assertForbidden();
        $this->actingAs($clerk)->postJson('/p/accounts/actions/vouchers', ['type' => 'opening', 'date' => now()->toDateString(), 'lines' => $lines])->assertStatus(422);
    }

    public function test_dates_follow_the_organization_time_zone(): void
    {
        DB::table('organizations')->where('id', $this->admin->organization_id)->update(['timezone' => 'Asia/Karachi']);
        new \Plugins\Accounts\Books($this->admin->organization_id);

        // 20:30 UTC is 01:30 the next morning in Karachi.
        $this->assertSame('2026-03-11', \Plugins\Accounts\Books::day('2026-03-10 20:30:00'));
        $this->assertSame('2026-03-10', \Plugins\Accounts\Books::day('2026-03-10'));
        $this->assertSame('2026-03-10', \Plugins\Accounts\Books::day('2026-03-10 00:00:00'));

        $this->travelTo(\Illuminate\Support\Carbon::parse('2026-03-10 21:00:00', 'UTC'));
        $this->assertSame('2026-03-11', \Plugins\Accounts\Books::day(null));
        $this->getJson('/p/accounts/data/report/profit-loss')->assertOk()->assertJsonPath('to', '2026-03-11');
        $this->getJson('/p/accounts/data/boot')->assertOk()->assertJsonPath('today', '2026-03-11');
        $this->travelBack();

        DB::table('organizations')->where('id', $this->admin->organization_id)->update(['timezone' => 'UTC']);
        new \Plugins\Accounts\Books($this->admin->organization_id);
    }

    public function test_another_organization_cannot_see_or_use_these_books(): void
    {
        $id = $this->journal([
            ['account_id' => $this->account('cash'), 'debit' => 100, 'credit' => 0],
            ['account_id' => $this->account('capital'), 'debit' => 0, 'credit' => 100],
        ])->assertOk()->json('voucher.id');
        $cash = $this->account('cash');

        $other = $this->makeStaff($this->makeOrganization('Other Shop'), 'other@example.test');
        $this->actingAs($other);

        $this->getJson("/p/accounts/data/vouchers/{$id}")->assertNotFound();
        $this->assertSame(0, $this->getJson('/p/accounts/data/vouchers')->assertOk()->json('total'));
        $this->assertMoney(0, $this->balance('cash'));
        // Their own chart has different account ids; ours are refused.
        $this->journal([
            ['account_id' => $cash, 'debit' => 100, 'credit' => 0],
            ['account_id' => $this->account('capital'), 'debit' => 0, 'credit' => 100],
        ])->assertStatus(422);
    }
}
