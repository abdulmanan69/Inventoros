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

    public function test_cost_centres_split_income_and_expense(): void
    {
        $centres = $this->postJson('/p/accounts/actions/cost-centres', ['code' => 'LHR', 'name' => 'Lahore branch'])
            ->assertOk()->json('cost_centres');
        $this->postJson('/p/accounts/actions/cost-centres', ['code' => 'LHR', 'name' => 'Again'])->assertStatus(422);
        $centre = $centres[0]['id'];
        $this->assertSame('LHR', $this->getJson('/p/accounts/data/boot')->json('cost_centres.0.code'));

        $this->postJson('/p/accounts/actions/vouchers', [
            'type' => 'expense', 'date' => now()->toDateString(),
            'lines' => [
                ['account_id' => $this->account('6100'), 'debit' => 700, 'credit' => 0, 'cost_centre_id' => $centre],
                ['account_id' => $this->account('6200'), 'debit' => 300, 'credit' => 0],
                ['account_id' => $this->account('cash'), 'debit' => 0, 'credit' => 1000],
            ],
        ])->assertOk()->assertJsonPath('voucher.lines.0.cost_centre', 'Lahore branch');

        // A cost centre that is not this organization's is refused.
        $this->journal([
            ['account_id' => $this->account('cash'), 'debit' => 10, 'credit' => 0, 'cost_centre_id' => 999999],
            ['account_id' => $this->account('capital'), 'debit' => 0, 'credit' => 10],
        ])->assertStatus(422);

        $report = $this->getJson('/p/accounts/data/report/cost-centres')->assertOk()->json();
        $this->assertSame('LHR', $report['rows'][0]['code']);
        $this->assertMoney(700, $report['rows'][0]['expense']);
        $this->assertSame('No cost centre', $report['rows'][1]['name']);
        $this->assertMoney(300, $report['rows'][1]['expense']);
        $this->assertMoney(1000, $report['total_expense']);

        // One with entries is kept.
        $this->postJson("/p/accounts/actions/cost-centres/{$centre}/delete")->assertStatus(422);
    }

    public function test_a_budget_is_compared_with_what_was_spent(): void
    {
        $rent = $this->account('6100');
        $year = (int) now()->year;

        $this->postJson('/p/accounts/actions/budgets', [
            'year' => $year, 'rows' => [['account_id' => $rent, 'months' => array_fill(0, 12, 1000)]],
        ])->assertOk();
        // Only income and expense accounts take a budget.
        $this->postJson('/p/accounts/actions/budgets', [
            'year' => $year, 'rows' => [['account_id' => $this->account('cash'), 'months' => array_fill(0, 12, 5)]],
        ])->assertStatus(422);

        $stored = collect($this->getJson('/p/accounts/data/budgets?year='.$year)->assertOk()->json('rows'))->firstWhere('account_id', $rent);
        $this->assertMoney(1000, $stored['months'][0]);
        $this->assertMoney(1000, $stored['months'][11]);

        $this->postJson('/p/accounts/actions/vouchers', [
            'type' => 'expense', 'date' => now()->toDateString(),
            'lines' => [
                ['account_id' => $rent, 'debit' => 1200, 'credit' => 0],
                ['account_id' => $this->account('cash'), 'debit' => 0, 'credit' => 1200],
            ],
        ])->assertOk();

        $report = $this->getJson('/p/accounts/data/report/budget')->assertOk()->json();
        $row = collect($report['rows'])->firstWhere('id', $rent);
        $this->assertMoney(1000, $row['budget']);
        $this->assertMoney(1200, $row['actual']);
        $this->assertMoney(-200, $row['variance']);
        $this->assertMoney(120, $row['used']);
        $this->assertMoney(1000, $report['expense_budget']);
        $this->assertMoney(-1200, $report['profit_actual']);
    }

    public function test_cheques_wait_in_hand_until_they_clear_or_bounce(): void
    {
        $organization = $this->admin->organization;
        $customer = $this->makeCustomer($organization, 'Cheque Buyer');
        $supplier = Supplier::create(['organization_id' => $organization->id, 'name' => 'Wholesaler', 'email' => 'w@example.test', 'is_active' => true]);
        $bank = $this->account('bank');
        $today = now()->toDateString();
        $due = now()->addDays(10)->toDateString();
        $find = fn (array $list, string $number) => collect($list['rows'])->firstWhere('cheque_no', $number);

        $this->journal([
            ['account_id' => $this->account('receivable'), 'debit' => 500, 'credit' => 0, 'party_type' => 'customer', 'party_id' => $customer->id],
            ['account_id' => $this->account('sales'), 'debit' => 0, 'credit' => 500],
        ])->assertOk();

        // A post-dated cheque from the customer settles what they owe, but is not money in the bank yet.
        $list = $this->postJson('/p/accounts/actions/cheques', [
            'direction' => 'received', 'cheque_no' => 'C-100', 'bank_name' => 'HBL', 'cheque_date' => $due, 'date' => $today,
            'amount' => 500, 'party_type' => 'customer', 'party_id' => $customer->id,
        ])->assertOk()->json();
        $this->assertMoney(500, $list['pending_received']);
        $this->assertMoney(0, $this->balance('receivable'));
        $this->assertMoney(500, $this->balance('cheques_in_hand'));
        $this->assertMoney(0, $this->balance('bank'));
        $id = $find($list, 'C-100')['id'];
        $this->assertSame('Cheque Buyer', $find($list, 'C-100')['party_name']);

        // It cannot clear before the date written on it.
        $this->postJson("/p/accounts/actions/cheques/{$id}/clear", ['date' => $today, 'bank_account_id' => $bank])->assertStatus(422);
        $list = $this->postJson("/p/accounts/actions/cheques/{$id}/clear", ['date' => $due, 'bank_account_id' => $bank])->assertOk()->json();
        $this->assertSame('cleared', $find($list, 'C-100')['status']);
        $this->assertMoney(500, $this->balance('bank'));
        $this->assertMoney(0, $this->balance('cheques_in_hand'));
        $this->postJson("/p/accounts/actions/cheques/{$id}/clear", ['date' => $due, 'bank_account_id' => $bank])->assertStatus(422);

        // A cheque given to a supplier that the bank returns: the debt comes back.
        $this->postJson('/p/accounts/actions/cheques', [
            'direction' => 'issued', 'cheque_no' => 'P-7', 'cheque_date' => $today, 'date' => $today, 'amount' => 300,
            'party_type' => 'supplier', 'party_id' => $supplier->id,
        ])->assertStatus(422);
        $list = $this->postJson('/p/accounts/actions/cheques', [
            'direction' => 'issued', 'cheque_no' => 'P-7', 'cheque_date' => $today, 'date' => $today, 'amount' => 300,
            'party_type' => 'supplier', 'party_id' => $supplier->id, 'bank_account_id' => $bank,
        ])->assertOk()->json();
        $this->assertMoney(300, $list['pending_issued']);
        $this->assertMoney(300, $this->balance('payable'));
        $this->assertMoney(-300, $this->balance('cheques_issued'));
        $issued = $find($list, 'P-7')['id'];
        $list = $this->postJson("/p/accounts/actions/cheques/{$issued}/bounce", ['date' => $today])->assertOk()->json();
        $this->assertSame('bounced', $find($list, 'P-7')['status']);
        $this->assertMoney(0, $this->balance('payable'));
        $this->assertMoney(0, $this->balance('cheques_issued'));
        $this->assertMoney(500, $this->balance('bank'));

        // One entered by mistake is withdrawn with its voucher.
        $list = $this->postJson('/p/accounts/actions/cheques', [
            'direction' => 'received', 'cheque_no' => 'C-101', 'cheque_date' => $today, 'date' => $today, 'amount' => 50,
            'account_id' => $this->account('capital'), 'party_name' => 'Owner',
        ])->assertOk()->json();
        $this->assertMoney(50, $this->balance('cheques_in_hand'));
        $mistake = $find($list, 'C-101')['id'];
        $list = $this->postJson("/p/accounts/actions/cheques/{$mistake}/cancel")->assertOk()->json();
        $this->assertSame('cancelled', $find($list, 'C-101')['status']);
        $this->assertMoney(0, $this->balance('cheques_in_hand'));
        $this->assertMoney(0, $list['pending_received']);
    }

    public function test_bank_entries_are_ticked_off_against_the_statement(): void
    {
        $bank = $this->account('bank');
        $today = now()->toDateString();
        $url = '/p/accounts/data/reconciliation?account_id='.$bank;

        $this->journal([
            ['account_id' => $bank, 'debit' => 1000, 'credit' => 0],
            ['account_id' => $this->account('capital'), 'debit' => 0, 'credit' => 1000],
        ])->assertOk();
        $this->postJson('/p/accounts/actions/vouchers', [
            'type' => 'bank_payment', 'date' => $today, 'payee' => 'Landlord',
            'lines' => [
                ['account_id' => $this->account('6100'), 'debit' => 400, 'credit' => 0],
                ['account_id' => $bank, 'debit' => 0, 'credit' => 400],
            ],
        ])->assertOk();

        $open = $this->getJson($url)->assertOk()->json();
        $this->assertMoney(600, $open['book_balance']);
        $this->assertMoney(1000, $open['uncleared_deposits']);
        $this->assertMoney(400, $open['uncleared_payments']);
        $this->assertMoney(0, $open['cleared_balance']);
        $this->assertCount(2, $open['lines']);
        $deposit = collect($open['lines'])->first(fn ($line) => (float) $line['debit'] > 0)['id'];

        $this->postJson('/p/accounts/actions/reconcile', ['account_id' => $bank, 'line_ids' => [$deposit], 'cleared_on' => $today])
            ->assertOk()->assertJsonPath('changed', 1);
        $after = $this->getJson($url)->assertOk()->json();
        $this->assertMoney(1000, $after['cleared_balance']);
        $this->assertMoney(0, $after['uncleared_deposits']);
        $this->assertCount(1, $after['lines']);

        $all = $this->getJson($url.'&all=1')->assertOk()->json('lines');
        $this->assertCount(2, $all);
        $this->assertSame($today, collect($all)->firstWhere('id', $deposit)['cleared_on']);

        $this->postJson('/p/accounts/actions/reconcile', ['account_id' => $bank, 'line_ids' => [$deposit], 'cleared_on' => null])
            ->assertOk()->assertJsonPath('changed', 1);
        $this->assertMoney(0, $this->getJson($url)->json('cleared_balance'));

        // Only cash and bank accounts are reconciled.
        $this->getJson('/p/accounts/data/reconciliation?account_id='.$this->account('6100'))->assertStatus(422);
    }

    public function test_attendance_feeds_a_payslip_that_posts_the_salary(): void
    {
        $employee = $this->postJson('/p/accounts/actions/employees', ['name' => 'Sana', 'salary' => 3000, 'allowance' => 500, 'tax' => 100])
            ->assertOk()->json('employees.0');
        $this->assertMoney(500, $employee['allowance']);
        $cash = $this->account('cash');
        $month = '2026-04';

        foreach (['2026-04-01' => 'present', '2026-04-02' => 'absent', '2026-04-03' => 'half'] as $date => $status) {
            $this->postJson('/p/accounts/actions/attendance', [
                'date' => $date, 'rows' => [['employee_id' => $employee['id'], 'status' => $status]],
            ])->assertOk()->assertJsonPath('rows.0.status', $status);
        }
        $this->postJson('/p/accounts/actions/attendance', [
            'date' => '2026-04-04', 'rows' => [['employee_id' => $employee['id'], 'status' => 'asleep']],
        ])->assertStatus(422);

        $row = $this->getJson('/p/accounts/data/payroll?month='.$month)->assertOk()->json('rows.0');
        $this->assertMoney(1.5, $row['attendance']['present']);
        $this->assertMoney(1.5, $row['attendance']['absent']);
        // 3000 over 30 days, for a day and a half.
        $this->assertMoney(150, $row['suggested']['absent_deduction']);
        $this->assertNull($row['payslip']);

        $slip = [
            'employee_id' => $employee['id'], 'month' => $month, 'date' => '2026-04-30', 'account_id' => $cash,
            'basic' => 3000, 'allowances' => 500, 'overtime' => 0, 'absent_deduction' => 150, 'other_deduction' => 0,
            'tax' => 100, 'deduct_advance' => 0,
        ];
        $paid = $this->postJson('/p/accounts/actions/payslips', $slip)->assertOk()->json('rows.0.payslip');
        $this->assertMoney(3250, $paid['net']);
        $this->assertMoney(1.5, $paid['absent']);
        $this->assertMoney(3350, $this->balance('salaries'));
        $this->assertMoney(-100, $this->balance('payroll_tax'));
        $this->assertMoney(-3250, $this->balance('cash'));

        // One payslip per employee per month.
        $this->postJson('/p/accounts/actions/payslips', $slip)->assertStatus(422);

        $after = $this->postJson("/p/accounts/actions/payslips/{$paid['id']}/void", ['month' => $month])->assertOk()->json('rows.0');
        $this->assertNull($after['payslip']);
        $this->assertMoney(0, $this->balance('salaries'));
        $this->assertMoney(0, $this->balance('cash'));
    }

    public function test_a_voucher_in_another_currency_is_kept_in_the_organization_currency(): void
    {
        $cash = $this->account('cash');
        $today = now()->toDateString();

        $voucher = $this->postJson('/p/accounts/actions/vouchers', [
            'type' => 'cash_receipt', 'date' => $today, 'currency' => 'eur', 'rate' => 1.1,
            'lines' => [
                ['account_id' => $cash, 'debit' => 100.33, 'credit' => 0],
                ['account_id' => $this->account('other_income'), 'debit' => 0, 'credit' => 100.33],
            ],
        ])->assertOk()->json('voucher');
        $this->assertSame('EUR', $voucher['currency']);
        $this->assertMoney(1.1, $voucher['rate']);
        $this->assertMoney(110.36, $voucher['amount']);
        $this->assertMoney(100.33, $voucher['lines'][0]['fc_debit']);
        $this->assertMoney(110.36, $this->balance('cash'));

        // The organization's own currency needs no rate and keeps none.
        $this->postJson('/p/accounts/actions/vouchers', [
            'type' => 'cash_receipt', 'date' => $today, 'currency' => 'USD', 'rate' => 5,
            'lines' => [
                ['account_id' => $cash, 'debit' => 10, 'credit' => 0],
                ['account_id' => $this->account('other_income'), 'debit' => 0, 'credit' => 10],
            ],
        ])->assertOk()->assertJsonPath('voucher.currency', null);
        $this->assertMoney(120.36, $this->balance('cash'));

        // Another currency without a rate is refused.
        $this->postJson('/p/accounts/actions/vouchers', [
            'type' => 'cash_receipt', 'date' => $today, 'currency' => 'EUR',
            'lines' => [
                ['account_id' => $cash, 'debit' => 10, 'credit' => 0],
                ['account_id' => $this->account('other_income'), 'debit' => 0, 'credit' => 10],
            ],
        ])->assertStatus(422);

        // Cents lost to rounding go to exchange gain or loss, so the voucher still balances.
        $rounded = $this->journal([
            ['account_id' => $cash, 'debit' => 10.01, 'credit' => 0],
            ['account_id' => $this->account('bank'), 'debit' => 10.01, 'credit' => 0],
            ['account_id' => $this->account('capital'), 'debit' => 0, 'credit' => 20.02],
        ], ['currency' => 'EUR', 'rate' => 3.333])->assertOk()->json('voucher');
        $this->assertCount(4, $rounded['lines']);
        $this->assertMoney(0.01, $this->balance('exchange'));
        $this->assertTrue($this->getJson('/p/accounts/data/report/balance-sheet')->json('balanced'));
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

    public function test_default_accounts_roles_are_set_up_once_per_organization(): void
    {
        $org = $this->makeOrganization('Second Shop');
        \App\Domains\Organizations\Support\DefaultJobRoles::ensureFor($org->id);

        \Plugins\Accounts\Roles::ensureFor($org->id);

        $permissions = fn (string $name) => json_decode((string) DB::table('roles')
            ->where('organization_id', $org->id)->where('name', $name)->value('permissions'), true);

        $accountant = $permissions('Accountant');
        foreach (['accounts.view', 'accounts.post', 'accounts.manage', 'view_reports'] as $permission) {
            $this->assertContains($permission, $accountant);
        }
        $assistant = $permissions('Accounts assistant');
        $this->assertContains('accounts.view', $assistant);
        $this->assertContains('accounts.post', $assistant);
        $this->assertNotContains('accounts.manage', $assistant);
        $this->assertNotContains('accounts.view', $permissions('Cashier'));

        // An administrator's later change is never undone.
        DB::table('roles')->where('organization_id', $org->id)->where('name', 'Accountant')
            ->update(['permissions' => json_encode(['view_reports'])]);
        DB::table('roles')->where('organization_id', $org->id)->where('name', 'Accounts assistant')->delete();

        \Plugins\Accounts\Roles::ensureFor($org->id);
        \Plugins\Accounts\Roles::ensureAll();

        $this->assertSame(['view_reports'], $permissions('Accountant'));
        $this->assertSame(0, DB::table('roles')->where('organization_id', $org->id)->where('name', 'Accounts assistant')->count());
    }

    public function test_the_organization_of_the_test_was_set_up_on_activation(): void
    {
        $org = $this->admin->organization_id;

        $this->assertSame(1, DB::table('acc_role_defaults')->where('organization_id', $org)->count());
        $this->assertSame(1, DB::table('roles')->where('organization_id', $org)->where('name', 'Accounts assistant')->count());
    }
}
