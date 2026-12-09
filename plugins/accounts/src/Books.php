<?php

declare(strict_types=1);

namespace Plugins\Accounts;

use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

/** A rule of the books was broken; the message is safe to show the user. */
final class BooksException extends \RuntimeException {}

/**
 * The ledger of one organization: chart of accounts, vouchers and their
 * lines. Every query here is limited to that organization.
 */
final class Books
{
    public const ACCOUNT_TYPES = ['asset', 'liability', 'equity', 'income', 'expense'];

    /** Kinds a user may give an account of their own. */
    public const USER_KINDS = ['cash', 'bank', 'fixed_asset', 'cogs'];

    /** Voucher types entered by hand. */
    public const MANUAL_TYPES = ['journal', 'cash_payment', 'cash_receipt', 'bank_payment', 'bank_receipt', 'expense'];

    public const PREFIXES = [
        'journal' => 'JV', 'cash_payment' => 'CPV', 'cash_receipt' => 'CRV',
        'bank_payment' => 'BPV', 'bank_receipt' => 'BRV', 'expense' => 'EXP',
        'sales' => 'SI', 'receipt' => 'RC', 'refund' => 'RF', 'purchase' => 'PI',
        'sales_return' => 'SR', 'purchase_return' => 'PR', 'stock' => 'ST',
        'opening' => 'OB', 'depreciation' => 'DEP', 'asset' => 'FA',
        'disposal' => 'DSP', 'salary' => 'SAL', 'cheque' => 'CHQ',
    ];

    /** Sources that mirror a warehouse record and so cannot be voided by hand. */
    public const WAREHOUSE_SOURCES = ['order', 'payment', 'purchase_order', 'return', 'adjustment'];

    /** code, name, type, kind, system key */
    public const DEFAULT_CHART = [
        ['1000', 'Cash in hand', 'asset', 'cash', 'cash'],
        ['1010', 'Bank account', 'asset', 'bank', 'bank'],
        ['1050', 'Cheques in hand', 'asset', null, 'cheques_in_hand'],
        ['1100', 'Accounts receivable', 'asset', 'receivable', 'receivable'],
        ['1150', 'Employee advances', 'asset', 'advance', 'advances'],
        ['1200', 'Inventory', 'asset', 'inventory', 'inventory'],
        ['1300', 'Input tax', 'asset', 'tax', 'input_tax'],
        ['1500', 'Fixed assets', 'asset', 'fixed_asset', 'fixed_assets'],
        ['1510', 'Furniture and fixtures', 'asset', 'fixed_asset', null],
        ['1520', 'Vehicles', 'asset', 'fixed_asset', null],
        ['1530', 'Computers and equipment', 'asset', 'fixed_asset', null],
        ['1590', 'Accumulated depreciation', 'asset', 'accumulated_depreciation', 'accumulated_depreciation'],
        ['2000', 'Accounts payable', 'liability', 'payable', 'payable'],
        ['2050', 'Post-dated cheques issued', 'liability', null, 'cheques_issued'],
        ['2150', 'Salary tax payable', 'liability', null, 'payroll_tax'],
        ['2100', 'Sales tax payable', 'liability', 'tax', 'output_tax'],
        ['2200', 'Salaries payable', 'liability', null, null],
        ['2300', 'Loans payable', 'liability', null, null],
        ['3000', 'Owner capital', 'equity', null, 'capital'],
        ['3100', 'Owner drawings', 'equity', null, null],
        ['3900', 'Opening balance equity', 'equity', null, 'opening'],
        ['4000', 'Sales', 'income', 'sales', 'sales'],
        ['4050', 'Sales returns', 'income', 'sales', 'sales_returns'],
        ['4100', 'Shipping income', 'income', null, 'shipping_income'],
        ['4900', 'Other income', 'income', null, 'other_income'],
        ['5000', 'Cost of goods sold', 'expense', 'cogs', 'cogs'],
        ['5100', 'Stock adjustments', 'expense', 'cogs', 'stock_adjustments'],
        ['5150', 'Purchase costs', 'expense', 'cogs', 'purchase_costs'],
        ['6000', 'Salaries and wages', 'expense', null, 'salaries'],
        ['6100', 'Rent', 'expense', null, null],
        ['6200', 'Utilities', 'expense', null, null],
        ['6300', 'Transport and fuel', 'expense', null, null],
        ['6400', 'Repairs and maintenance', 'expense', null, null],
        ['6500', 'Office supplies', 'expense', null, null],
        ['6600', 'Phone and internet', 'expense', null, null],
        ['6700', 'Marketing', 'expense', null, null],
        ['6800', 'Bank charges', 'expense', null, null],
        ['6850', 'Depreciation', 'expense', null, 'depreciation'],
        ['6860', 'Loss or gain on asset disposal', 'expense', null, 'disposal'],
        ['6870', 'Exchange gain or loss', 'expense', null, 'exchange'],
        ['6900', 'Miscellaneous expenses', 'expense', null, null],
    ];

    /** @var array<string, int>|null */
    private ?array $keys = null;

    private ?array $settings = null;

    /** The time zone "today" and record dates are read in. */
    private static ?string $zone = null;

    public function __construct(public readonly int $org)
    {
        self::useZoneOf($org);
    }

    private static function useZoneOf(int $org): void
    {
        $zone = DB::table('organizations')->where('id', $org)->value('timezone');
        self::$zone = is_string($zone) && in_array($zone, timezone_identifiers_list(), true) ? $zone : null;
    }

    /**
     * The organization's time zone. A date can be asked for before any
     * ledger is opened in this request; the signed-in user's organization
     * answers then.
     */
    private static function zone(): ?string
    {
        if (self::$zone === null && ($user = auth()->user()) !== null) {
            self::useZoneOf((int) $user->organization_id);
        }

        return self::$zone;
    }

    /** Now, in the organization's time zone. */
    public static function now(): Carbon
    {
        return Carbon::now(self::zone() ?? config('app.timezone'));
    }

    public static function money(mixed $value): float
    {
        return round((float) $value, 2);
    }

    public static function fmt(mixed $value): string
    {
        return number_format(round((float) $value, 2), 2, '.', '');
    }

    public static function day(mixed $value): string
    {
        if ($value === null || $value === '') {
            return self::now()->toDateString();
        }
        // A stored moment (a sale at 01:00) belongs to the organization's
        // day, not the server's. A plain date is left as it is.
        $text = $value instanceof \DateTimeInterface ? $value->format('Y-m-d H:i:s') : (string) $value;
        $zone = self::zone();
        if ($zone !== null && strlen($text) > 10 && ! str_contains($text, '00:00:00')) {
            return Carbon::parse($text, config('app.timezone'))->setTimezone($zone)->toDateString();
        }

        return Carbon::parse($text)->toDateString();
    }

    /** @return array{account_id:int,debit:float,credit:float,party_type:?string,party_id:?int,memo:?string} */
    public static function line(int $accountId, float $debit, float $credit, ?string $partyType = null, ?int $partyId = null, ?string $memo = null): array
    {
        return [
            'account_id' => $accountId, 'debit' => $debit, 'credit' => $credit,
            'party_type' => $partyId ? $partyType : null, 'party_id' => $partyId ?: null, 'memo' => $memo,
        ];
    }

    // ----------------------------------------------------------------- chart

    /** Add the default chart, or any system account that is missing. */
    public function ensureChart(): void
    {
        $existing = DB::table('acc_accounts')->where('organization_id', $this->org)->get(['code', 'system_key']);
        $codes = $existing->pluck('code')->all();
        $keys = $existing->pluck('system_key')->filter()->all();
        $fresh = $existing->isEmpty();
        $now = now();

        foreach (self::DEFAULT_CHART as [$code, $name, $type, $kind, $key]) {
            if ($fresh ? false : ($key === null || in_array($key, $keys, true))) {
                continue;
            }
            while (in_array($code, $codes, true)) {
                $code = (string) ((int) $code + 1);
            }
            try {
                DB::table('acc_accounts')->insert([
                    'organization_id' => $this->org, 'code' => $code, 'name' => $name, 'type' => $type,
                    'kind' => $kind, 'system_key' => $key, 'is_active' => true,
                    'created_at' => $now, 'updated_at' => $now,
                ]);
                $codes[] = $code;
            } catch (\Throwable) {
                // Another request added it first.
            }
        }
        $this->keys = null;
    }

    public function accountId(string $key): int
    {
        if ($this->keys === null || ! isset($this->keys[$key])) {
            $this->keys = $this->loadKeys();
            if (! isset($this->keys[$key])) {
                $this->ensureChart();
                $this->keys = $this->loadKeys();
            }
        }
        if (! isset($this->keys[$key])) {
            throw new BooksException("The chart of accounts has no \"{$key}\" account.");
        }

        return $this->keys[$key];
    }

    /** @return array<string, int> */
    private function loadKeys(): array
    {
        return DB::table('acc_accounts')->where('organization_id', $this->org)->whereNotNull('system_key')
            ->pluck('id', 'system_key')->map(fn ($id) => (int) $id)->all();
    }

    /** Every account with its balance (debit minus credit) up to $to. */
    public function accounts(?string $to = null): array
    {
        $balances = $this->totals(null, $to);

        return DB::table('acc_accounts')->where('organization_id', $this->org)->orderBy('code')->get()
            ->map(function ($a) use ($balances) {
                $t = $balances[(int) $a->id] ?? ['debit' => 0.0, 'credit' => 0.0];

                return [
                    'id' => (int) $a->id, 'code' => $a->code, 'name' => $a->name, 'type' => $a->type,
                    'kind' => $a->kind, 'system' => $a->system_key !== null, 'system_key' => $a->system_key,
                    'bank_name' => $a->bank_name, 'account_number' => $a->account_number, 'branch' => $a->branch,
                    'notes' => $a->notes, 'is_active' => (bool) $a->is_active,
                    'balance' => self::money($t['debit'] - $t['credit']),
                ];
            })->all();
    }

    public function saveAccount(array $data, ?int $id = null): int
    {
        $code = trim((string) $data['code']);
        $clash = DB::table('acc_accounts')->where('organization_id', $this->org)->where('code', $code)
            ->when($id, fn ($q) => $q->where('id', '!=', $id))->exists();
        if ($clash) {
            throw new BooksException("Account code {$code} is already used.");
        }

        $row = [
            'code' => $code,
            'name' => trim((string) $data['name']),
            'bank_name' => $data['bank_name'] ?? null,
            'account_number' => $data['account_number'] ?? null,
            'branch' => $data['branch'] ?? null,
            'notes' => $data['notes'] ?? null,
            'updated_at' => now(),
        ];

        if ($id === null) {
            return (int) DB::table('acc_accounts')->insertGetId($row + [
                'organization_id' => $this->org,
                'type' => $data['type'],
                'kind' => $this->kindFor($data['type'], $data['kind'] ?? null),
                'is_active' => true,
                'created_at' => now(),
            ]);
        }

        $account = DB::table('acc_accounts')->where('organization_id', $this->org)->where('id', $id)->first();
        if (! $account) {
            throw new BooksException('That account does not exist.');
        }
        if ($account->system_key === null) {
            $used = DB::table('acc_lines')->where('organization_id', $this->org)->where('account_id', $id)->exists();
            if (! $used) {
                $row['type'] = $data['type'];
                $row['kind'] = $this->kindFor($data['type'], $data['kind'] ?? null);
            }
            $row['is_active'] = (bool) ($data['is_active'] ?? true);
        }
        DB::table('acc_accounts')->where('id', $id)->update($row);

        return $id;
    }

    private function kindFor(string $type, ?string $kind): ?string
    {
        if ($kind === null || $kind === '' || ! in_array($kind, self::USER_KINDS, true)) {
            return null;
        }
        $fits = $kind === 'cogs' ? $type === 'expense' : $type === 'asset';

        return $fits ? $kind : null;
    }

    public function deleteAccount(int $id): void
    {
        $account = DB::table('acc_accounts')->where('organization_id', $this->org)->where('id', $id)->first();
        if (! $account) {
            throw new BooksException('That account does not exist.');
        }
        if ($account->system_key !== null) {
            throw new BooksException('This account is used by automatic postings and cannot be deleted.');
        }
        if (DB::table('acc_lines')->where('organization_id', $this->org)->where('account_id', $id)->exists()
            || DB::table('acc_assets')->where('organization_id', $this->org)->where('account_id', $id)->exists()) {
            throw new BooksException('This account has entries. Make it inactive instead.');
        }
        DB::table('acc_accounts')->where('id', $id)->delete();
    }

    // -------------------------------------------------------------- settings

    public function settings(): array
    {
        if ($this->settings !== null) {
            return $this->settings;
        }
        $stored = DB::table('acc_settings')->where('organization_id', $this->org)->value('data');
        $data = is_string($stored) ? (json_decode($stored, true) ?: []) : [];
        $auto = ['sales' => true, 'payments' => true, 'purchases' => true, 'returns' => true, 'adjustments' => true];

        return $this->settings = [
            'lock_date' => $data['lock_date'] ?? null,
            'fiscal_start_month' => (int) ($data['fiscal_start_month'] ?? 7),
            'auto' => array_merge($auto, array_intersect_key((array) ($data['auto'] ?? []), $auto)),
            'bank_account_id' => isset($data['bank_account_id']) ? (int) $data['bank_account_id'] : null,
            'cash_account_id' => isset($data['cash_account_id']) ? (int) $data['cash_account_id'] : null,
        ];
    }

    public function saveSettings(array $data): array
    {
        $current = $this->settings();
        $next = [
            'lock_date' => array_key_exists('lock_date', $data) ? ($data['lock_date'] ? self::day($data['lock_date']) : null) : $current['lock_date'],
            'fiscal_start_month' => max(1, min(12, (int) ($data['fiscal_start_month'] ?? $current['fiscal_start_month']))),
            'auto' => array_merge($current['auto'], array_map('boolval', array_intersect_key((array) ($data['auto'] ?? []), $current['auto']))),
            'bank_account_id' => $this->ownAccount($data['bank_account_id'] ?? $current['bank_account_id'], 'bank'),
            'cash_account_id' => $this->ownAccount($data['cash_account_id'] ?? $current['cash_account_id'], 'cash'),
        ];
        $json = json_encode($next);
        $exists = DB::table('acc_settings')->where('organization_id', $this->org)->exists();
        if ($exists) {
            DB::table('acc_settings')->where('organization_id', $this->org)->update(['data' => $json, 'updated_at' => now()]);
        } else {
            DB::table('acc_settings')->insert(['organization_id' => $this->org, 'data' => $json, 'created_at' => now(), 'updated_at' => now()]);
        }
        $this->settings = null;

        return $this->settings();
    }

    private function ownAccount(mixed $id, string $kind): ?int
    {
        if (! $id) {
            return null;
        }
        $found = DB::table('acc_accounts')->where('organization_id', $this->org)->where('id', (int) $id)
            ->where('kind', $kind)->exists();

        return $found ? (int) $id : null;
    }

    /** The account money of a payment method lands in. */
    public function moneyAccount(string $method): int
    {
        $settings = $this->settings();
        if (in_array($method, ['cash', 'other'], true)) {
            return $settings['cash_account_id'] ?? $this->accountId('cash');
        }

        return $settings['bank_account_id'] ?? $this->accountId('bank');
    }

    public function locked(string $date): bool
    {
        $lock = $this->settings()['lock_date'];

        return $lock !== null && $date <= $lock;
    }

    // -------------------------------------------------------------- vouchers

    /**
     * Post a voucher. $voucher: type, date, narration, reference, payee,
     * source_type, source_id, lines[].
     */
    public function post(array $voucher, ?int $userId = null): int
    {
        $date = self::day($voucher['date'] ?? null);
        if ($this->locked($date)) {
            throw new BooksException('The books are closed up to '.$this->settings()['lock_date'].'. Use a later date.');
        }
        [$lines, $amount] = $this->checkedLines($voucher['lines'] ?? []);
        $type = (string) $voucher['type'];
        $prefix = self::PREFIXES[$type] ?? 'V';

        return DB::transaction(function () use ($voucher, $date, $lines, $amount, $type, $prefix, $userId) {
            $id = null;
            for ($attempt = 0; $attempt < 5 && $id === null; $attempt++) {
                $seq = (int) DB::table('acc_vouchers')->where('organization_id', $this->org)->where('type', $type)->max('seq') + 1;
                try {
                    $id = DB::transaction(fn () => (int) DB::table('acc_vouchers')->insertGetId([
                        'organization_id' => $this->org, 'type' => $type, 'seq' => $seq,
                        'number' => $prefix.'-'.str_pad((string) $seq, 5, '0', STR_PAD_LEFT),
                        'date' => $date,
                        'narration' => $voucher['narration'] ?? null,
                        'reference' => $voucher['reference'] ?? null,
                        'payee' => $voucher['payee'] ?? null,
                        'source_type' => $voucher['source_type'] ?? null,
                        'source_id' => $voucher['source_id'] ?? null,
                        'currency' => $voucher['currency'] ?? null,
                        'rate' => $voucher['rate'] ?? null,
                        'amount' => self::fmt($amount), 'status' => 'posted', 'created_by' => $userId,
                        'created_at' => now(), 'updated_at' => now(),
                    ]));
                } catch (\Illuminate\Database\QueryException $e) {
                    if ($attempt === 4) {
                        throw $e;
                    }
                }
            }
            $this->insertLines((int) $id, $date, $lines);

            return (int) $id;
        });
    }

    /**
     * Make the voucher of a source record match $voucher: create it, rewrite
     * it, or (when $voucher is null) void it. Closed periods are left alone.
     */
    public function replace(string $sourceType, int $sourceId, ?array $voucher, ?int $userId = null): ?int
    {
        $existing = DB::table('acc_vouchers')->where('organization_id', $this->org)
            ->where('source_type', $sourceType)->where('source_id', $sourceId)->first();

        if ($voucher === null) {
            if ($existing && $existing->status === 'posted' && ! $this->locked(self::day($existing->date))) {
                $this->setVoid((int) $existing->id, $userId, 'The record it came from was cancelled or removed.');
            }

            return null;
        }

        $voucher['source_type'] = $sourceType;
        $voucher['source_id'] = $sourceId;
        $date = self::day($voucher['date'] ?? null);

        if (! $existing) {
            try {
                return $this->post($voucher, $userId);
            } catch (BooksException) {
                return null;
            }
        }

        if ($this->locked($date) || $this->locked(self::day($existing->date))) {
            return (int) $existing->id;
        }

        try {
            [$lines, $amount] = $this->checkedLines($voucher['lines'] ?? []);
        } catch (BooksException) {
            return (int) $existing->id;
        }

        // A rewritten line keeps the day it was ticked off against the bank statement.
        $cleared = [];
        foreach (DB::table('acc_lines')->where('voucher_id', $existing->id)->whereNotNull('cleared_on')->get() as $old) {
            $cleared[$old->account_id.'|'.self::fmt($old->debit).'|'.self::fmt($old->credit)] = substr((string) $old->cleared_on, 0, 10);
        }
        foreach ($lines as $index => $line) {
            $key = $line['account_id'].'|'.self::fmt($line['debit']).'|'.self::fmt($line['credit']);
            if (isset($cleared[$key])) {
                $lines[$index]['cleared_on'] = $cleared[$key];
            }
        }

        return DB::transaction(function () use ($existing, $voucher, $date, $lines, $amount) {
            DB::table('acc_vouchers')->where('id', $existing->id)->update([
                'date' => $date,
                'narration' => $voucher['narration'] ?? null,
                'reference' => $voucher['reference'] ?? null,
                'payee' => $voucher['payee'] ?? null,
                'amount' => self::fmt($amount), 'status' => 'posted',
                'voided_by' => null, 'voided_at' => null, 'void_reason' => null,
                'updated_at' => now(),
            ]);
            DB::table('acc_lines')->where('voucher_id', $existing->id)->delete();
            $this->insertLines((int) $existing->id, $date, $lines);

            return (int) $existing->id;
        });
    }

    /** Void a voucher entered by hand. */
    public function void(int $id, ?int $userId, string $reason): void
    {
        $voucher = DB::table('acc_vouchers')->where('organization_id', $this->org)->where('id', $id)->first();
        if (! $voucher) {
            throw new BooksException('That voucher does not exist.');
        }
        if ($voucher->status !== 'posted') {
            throw new BooksException('That voucher is already void.');
        }
        if ($voucher->source_type !== null) {
            throw new BooksException(in_array($voucher->source_type, self::WAREHOUSE_SOURCES, true)
                ? 'This voucher follows a warehouse record. Cancel or change that record and the voucher follows.'
                : 'This voucher belongs to another screen (asset, cheque, payslip or purchase return). Undo it there.');
        }
        if ($this->locked(self::day($voucher->date))) {
            throw new BooksException('The books are closed for that date.');
        }
        $this->setVoid($id, $userId, $reason);
    }

    public function setVoid(int $id, ?int $userId, string $reason): void
    {
        DB::transaction(function () use ($id, $userId, $reason) {
            DB::table('acc_vouchers')->where('organization_id', $this->org)->where('id', $id)->update([
                'status' => 'void', 'voided_by' => $userId, 'voided_at' => now(),
                'void_reason' => mb_substr($reason, 0, 255), 'updated_at' => now(),
            ]);
            DB::table('acc_lines')->where('organization_id', $this->org)->where('voucher_id', $id)->update(['posted' => false]);
        });
    }

    /** @return array{0: list<array>, 1: float} the usable lines and the voucher amount */
    private function checkedLines(array $raw): array
    {
        $lines = [];
        $debit = 0.0;
        $credit = 0.0;
        foreach ($raw as $line) {
            $d = self::money($line['debit'] ?? 0);
            $c = self::money($line['credit'] ?? 0);
            if ($d < 0 || $c < 0) {
                throw new BooksException('Amounts cannot be negative.');
            }
            if ($d > 0 && $c > 0) {
                throw new BooksException('A line is either a debit or a credit, not both.');
            }
            if ($d == 0.0 && $c == 0.0) {
                continue;
            }
            $lines[] = [
                'account_id' => (int) $line['account_id'], 'debit' => $d, 'credit' => $c,
                'party_type' => ($line['party_id'] ?? null) ? ($line['party_type'] ?? null) : null,
                'party_id' => ($line['party_id'] ?? null) ? (int) $line['party_id'] : null,
                'memo' => isset($line['memo']) && $line['memo'] !== '' ? mb_substr((string) $line['memo'], 0, 255) : null,
                'cost_centre_id' => ! empty($line['cost_centre_id']) ? (int) $line['cost_centre_id'] : null,
                'fc_debit' => (float) ($line['fc_debit'] ?? 0) > 0 ? self::money($line['fc_debit']) : null,
                'fc_credit' => (float) ($line['fc_credit'] ?? 0) > 0 ? self::money($line['fc_credit']) : null,
                'cleared_on' => null,
            ];
            $debit += $d;
            $credit += $c;
        }
        if (count($lines) < 2) {
            throw new BooksException('A voucher needs at least two lines with amounts.');
        }
        if (abs($debit - $credit) > 0.004) {
            throw new BooksException('Debits ('.self::fmt($debit).') and credits ('.self::fmt($credit).') must be equal.');
        }

        $ids = array_values(array_unique(array_column($lines, 'account_id')));
        $known = DB::table('acc_accounts')->where('organization_id', $this->org)->whereIn('id', $ids)->count();
        if ($known !== count($ids)) {
            throw new BooksException('A line uses an account that does not exist.');
        }
        $centres = array_values(array_unique(array_filter(array_column($lines, 'cost_centre_id'))));
        if ($centres !== []) {
            $found = DB::table('acc_cost_centres')->where('organization_id', $this->org)->whereIn('id', $centres)->count();
            if ($found !== count($centres)) {
                throw new BooksException('A line uses a cost centre that does not exist.');
            }
        }

        return [$lines, self::money($debit)];
    }

    private function insertLines(int $voucherId, string $date, array $lines): void
    {
        $rows = [];
        foreach ($lines as $line) {
            $rows[] = [
                'organization_id' => $this->org, 'voucher_id' => $voucherId, 'account_id' => $line['account_id'],
                'date' => $date, 'debit' => self::fmt($line['debit']), 'credit' => self::fmt($line['credit']),
                'party_type' => $line['party_type'], 'party_id' => $line['party_id'],
                'memo' => $line['memo'], 'posted' => true,
                'cost_centre_id' => $line['cost_centre_id'] ?? null,
                'cleared_on' => $line['cleared_on'] ?? null,
                'fc_debit' => isset($line['fc_debit']) ? self::fmt($line['fc_debit']) : null,
                'fc_credit' => isset($line['fc_credit']) ? self::fmt($line['fc_credit']) : null,
            ];
        }
        DB::table('acc_lines')->insert($rows);
    }

    // ----------------------------------------------------------------- reads

    /**
     * Debit and credit totals per account for posted lines.
     * $from is inclusive, $to is inclusive; null means open.
     *
     * @return array<int, array{debit: float, credit: float}>
     */
    public function totals(?string $from, ?string $to, bool $beforeFrom = false): array
    {
        $query = DB::table('acc_lines')->where('organization_id', $this->org)->where('posted', true);
        if ($beforeFrom) {
            $query->where('date', '<', $from);
        } else {
            if ($from !== null) {
                $query->where('date', '>=', $from);
            }
            if ($to !== null) {
                $query->where('date', '<=', $to);
            }
        }
        $out = [];
        foreach ($query->selectRaw('account_id, SUM(debit) AS debit_total, SUM(credit) AS credit_total')->groupBy('account_id')->get() as $row) {
            $out[(int) $row->account_id] = ['debit' => (float) $row->debit_total, 'credit' => (float) $row->credit_total];
        }

        return $out;
    }

    public function voucher(int $id): ?array
    {
        $v = DB::table('acc_vouchers')->where('organization_id', $this->org)->where('id', $id)->first();
        if (! $v) {
            return null;
        }
        $lines = DB::table('acc_lines')->join('acc_accounts', 'acc_accounts.id', '=', 'acc_lines.account_id')
            ->leftJoin('acc_cost_centres', 'acc_cost_centres.id', '=', 'acc_lines.cost_centre_id')
            ->where('acc_lines.voucher_id', $id)->orderBy('acc_lines.id')
            ->get(['acc_lines.*', 'acc_accounts.code as account_code', 'acc_accounts.name as account_name', 'acc_cost_centres.name as cost_centre_name']);
        $names = $this->partyNames($lines->map(fn ($l) => [$l->party_type, $l->party_id])->all());

        return $this->voucherRow($v) + [
            'void_reason' => $v->void_reason,
            'lines' => $lines->map(fn ($l) => [
                'account_id' => (int) $l->account_id, 'account' => $l->account_code.' '.$l->account_name,
                'debit' => self::money($l->debit), 'credit' => self::money($l->credit),
                'party_type' => $l->party_type, 'party_id' => $l->party_id ? (int) $l->party_id : null,
                'party' => $l->party_id ? ($names[$l->party_type.':'.$l->party_id] ?? null) : null,
                'memo' => $l->memo,
                'cost_centre_id' => $l->cost_centre_id ? (int) $l->cost_centre_id : null,
                'cost_centre' => $l->cost_centre_name,
                'fc_debit' => $l->fc_debit !== null ? self::money($l->fc_debit) : null,
                'fc_credit' => $l->fc_credit !== null ? self::money($l->fc_credit) : null,
            ])->all(),
        ];
    }

    public function voucherRow(object $v): array
    {
        return [
            'id' => (int) $v->id, 'type' => $v->type, 'number' => $v->number, 'date' => self::day($v->date),
            'narration' => $v->narration, 'reference' => $v->reference, 'payee' => $v->payee,
            'amount' => self::money($v->amount), 'status' => $v->status,
            'source_type' => $v->source_type, 'source_id' => $v->source_id ? (int) $v->source_id : null,
            'currency' => $v->currency ?? null, 'rate' => isset($v->rate) ? (float) $v->rate : null,
        ];
    }

    public function vouchers(array $filters, int $page = 1, int $perPage = 50): array
    {
        $query = DB::table('acc_vouchers')->where('organization_id', $this->org);
        if (! empty($filters['type'])) {
            $query->where('type', $filters['type']);
        }
        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }
        if (! empty($filters['from'])) {
            $query->where('date', '>=', self::day($filters['from']));
        }
        if (! empty($filters['to'])) {
            $query->where('date', '<=', self::day($filters['to']));
        }
        if (! empty($filters['q'])) {
            $term = '%'.mb_strtolower(trim((string) $filters['q'])).'%';
            $query->where(function ($q) use ($term) {
                $q->whereRaw('LOWER(number) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(narration) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(payee) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(reference) LIKE ?', [$term]);
            });
        }
        $total = (clone $query)->count();
        $rows = $query->orderByDesc('date')->orderByDesc('id')->forPage(max(1, $page), $perPage)->get();

        return [
            'rows' => $rows->map(fn ($v) => $this->voucherRow($v))->all(),
            'total' => $total, 'page' => max(1, $page), 'per_page' => $perPage,
        ];
    }

    // --------------------------------------------------------------- parties

    public function partyExists(string $type, int $id): bool
    {
        $table = match ($type) {
            'customer' => 'customers', 'supplier' => 'suppliers', 'employee' => 'acc_employees', default => null,
        };

        return $table !== null && DB::table($table)->where('organization_id', $this->org)->where('id', $id)->exists();
    }

    /**
     * @param  list<array{0: ?string, 1: mixed}>  $pairs
     * @return array<string, string> "type:id" => name
     */
    public function partyNames(array $pairs): array
    {
        $ids = ['customer' => [], 'supplier' => [], 'employee' => []];
        foreach ($pairs as [$type, $id]) {
            if ($id && isset($ids[$type])) {
                $ids[$type][(int) $id] = true;
            }
        }
        $names = [];
        foreach (['customer' => 'customers', 'supplier' => 'suppliers', 'employee' => 'acc_employees'] as $type => $table) {
            if ($ids[$type] === []) {
                continue;
            }
            foreach (DB::table($table)->where('organization_id', $this->org)->whereIn('id', array_keys($ids[$type]))->get(['id', 'name']) as $row) {
                $names[$type.':'.$row->id] = (string) $row->name;
            }
        }

        return $names;
    }

    public function searchParties(string $type, string $term, int $limit = 20): array
    {
        $table = match ($type) {
            'customer' => 'customers', 'supplier' => 'suppliers', 'employee' => 'acc_employees', default => null,
        };
        if ($table === null) {
            return [];
        }
        $query = DB::table($table)->where('organization_id', $this->org);
        if ($table !== 'acc_employees') {
            $query->whereNull('deleted_at');
        }
        if (trim($term) !== '') {
            $query->whereRaw('LOWER(name) LIKE ?', ['%'.mb_strtolower(trim($term)).'%']);
        }

        return $query->orderBy('name')->limit($limit)->get(['id', 'name'])
            ->map(fn ($row) => ['id' => (int) $row->id, 'name' => (string) $row->name, 'type' => $type])->all();
    }
}
