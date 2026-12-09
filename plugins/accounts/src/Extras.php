<?php

declare(strict_types=1);

namespace Plugins\Accounts;

use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * Cost centres, budgets, cheques, bank reconciliation and payroll.
 * Everything here reads and writes one organization's books.
 */
final class Extras
{
    public const ATTENDANCE = ['present', 'absent', 'half', 'leave', 'holiday'];

    public function __construct(private readonly Books $books) {}

    // ---------------------------------------------------------- cost centres

    public function costCentres(): array
    {
        return DB::table('acc_cost_centres')->where('organization_id', $this->books->org)->orderBy('code')->get()
            ->map(fn ($c) => [
                'id' => (int) $c->id, 'code' => $c->code, 'name' => $c->name, 'is_active' => (bool) $c->is_active,
            ])->all();
    }

    public function saveCostCentre(array $data, ?int $id = null): int
    {
        $org = $this->books->org;
        $code = trim((string) $data['code']);
        $clash = DB::table('acc_cost_centres')->where('organization_id', $org)->where('code', $code)
            ->when($id, fn ($q) => $q->where('id', '!=', $id))->exists();
        if ($clash) {
            throw new BooksException("Cost centre code {$code} is already used.");
        }
        $row = [
            'code' => $code, 'name' => trim((string) $data['name']),
            'is_active' => (bool) ($data['is_active'] ?? true), 'updated_at' => now(),
        ];
        if ($id === null) {
            return (int) DB::table('acc_cost_centres')->insertGetId($row + ['organization_id' => $org, 'created_at' => now()]);
        }
        if (! DB::table('acc_cost_centres')->where('organization_id', $org)->where('id', $id)->exists()) {
            throw new BooksException('That cost centre does not exist.');
        }
        DB::table('acc_cost_centres')->where('organization_id', $org)->where('id', $id)->update($row);

        return $id;
    }

    public function deleteCostCentre(int $id): void
    {
        $org = $this->books->org;
        if (! DB::table('acc_cost_centres')->where('organization_id', $org)->where('id', $id)->exists()) {
            throw new BooksException('That cost centre does not exist.');
        }
        if (DB::table('acc_lines')->where('organization_id', $org)->where('cost_centre_id', $id)->exists()) {
            throw new BooksException('This cost centre has entries. Make it inactive instead.');
        }
        DB::table('acc_cost_centres')->where('organization_id', $org)->where('id', $id)->delete();
    }

    /** Income and expense of each cost centre in a period. */
    public function costCentreReport(string $from, string $to): array
    {
        $org = $this->books->org;
        $centres = DB::table('acc_cost_centres')->where('organization_id', $org)->orderBy('code')->get()->keyBy('id');
        $sums = DB::table('acc_lines')->join('acc_accounts', 'acc_accounts.id', '=', 'acc_lines.account_id')
            ->where('acc_lines.organization_id', $org)->where('acc_lines.posted', true)
            ->whereIn('acc_accounts.type', ['income', 'expense'])
            ->where('acc_lines.date', '>=', $from)->where('acc_lines.date', '<=', $to)
            ->groupBy('acc_lines.cost_centre_id', 'acc_accounts.id', 'acc_accounts.code', 'acc_accounts.name', 'acc_accounts.type')
            ->orderBy('acc_accounts.code')
            ->selectRaw('acc_lines.cost_centre_id AS centre_id, acc_accounts.id AS account_id, acc_accounts.code AS code, acc_accounts.name AS name, acc_accounts.type AS type, SUM(acc_lines.debit) AS debit_total, SUM(acc_lines.credit) AS credit_total')
            ->get();

        $groups = [];
        foreach ($sums as $row) {
            $key = $row->centre_id ? (int) $row->centre_id : 0;
            $amount = Books::money($row->type === 'income'
                ? (float) $row->credit_total - (float) $row->debit_total
                : (float) $row->debit_total - (float) $row->credit_total);
            if (abs($amount) < 0.005) {
                continue;
            }
            $groups[$key] ??= ['income' => 0.0, 'expense' => 0.0, 'accounts' => []];
            $groups[$key][$row->type] += $amount;
            $groups[$key]['accounts'][] = [
                'id' => (int) $row->account_id, 'code' => $row->code, 'name' => $row->name, 'type' => $row->type, 'amount' => $amount,
            ];
        }

        $rows = [];
        $total = ['income' => 0.0, 'expense' => 0.0];
        $add = function (int $key, string $code, string $name) use (&$rows, &$total, $groups) {
            $group = $groups[$key] ?? null;
            if ($group === null) {
                return;
            }
            $rows[] = [
                'id' => $key ?: null, 'code' => $code, 'name' => $name,
                'income' => Books::money($group['income']), 'expense' => Books::money($group['expense']),
                'net' => Books::money($group['income'] - $group['expense']), 'accounts' => $group['accounts'],
            ];
            $total['income'] += $group['income'];
            $total['expense'] += $group['expense'];
        };
        foreach ($centres as $id => $centre) {
            $add((int) $id, (string) $centre->code, (string) $centre->name);
        }
        $add(0, '', 'No cost centre');

        return [
            'from' => $from, 'to' => $to, 'rows' => $rows,
            'total_income' => Books::money($total['income']), 'total_expense' => Books::money($total['expense']),
            'total_net' => Books::money($total['income'] - $total['expense']),
        ];
    }

    // --------------------------------------------------------------- budgets

    public function budgets(int $year): array
    {
        $org = $this->books->org;
        $stored = [];
        foreach (DB::table('acc_budgets')->where('organization_id', $org)->where('year', $year)->get() as $b) {
            $stored[(int) $b->account_id][(int) $b->month] = Books::money($b->amount);
        }
        $rows = [];
        $accounts = DB::table('acc_accounts')->where('organization_id', $org)->whereIn('type', ['income', 'expense'])
            ->orderBy('code')->get();
        foreach ($accounts as $a) {
            if (! $a->is_active && ! isset($stored[(int) $a->id])) {
                continue;
            }
            $months = [];
            for ($m = 1; $m <= 12; $m++) {
                $months[] = $stored[(int) $a->id][$m] ?? 0.0;
            }
            $rows[] = ['account_id' => (int) $a->id, 'code' => $a->code, 'name' => $a->name, 'type' => $a->type, 'months' => $months];
        }

        return ['year' => $year, 'rows' => $rows];
    }

    /** @param  list<array{account_id: mixed, months: array}>  $rows */
    public function saveBudgets(int $year, array $rows): void
    {
        $org = $this->books->org;
        $ids = array_values(array_unique(array_map(fn ($r) => (int) $r['account_id'], $rows)));
        if ($ids === []) {
            return;
        }
        $known = DB::table('acc_accounts')->where('organization_id', $org)->whereIn('id', $ids)
            ->whereIn('type', ['income', 'expense'])->count();
        if ($known !== count($ids)) {
            throw new BooksException('A budget can only be set on an income or expense account.');
        }
        $insert = [];
        foreach ($rows as $row) {
            $months = array_values((array) ($row['months'] ?? []));
            for ($m = 1; $m <= 12; $m++) {
                $amount = Books::money($months[$m - 1] ?? 0);
                if ($amount < 0) {
                    throw new BooksException('A budget amount cannot be negative.');
                }
                if ($amount > 0) {
                    $insert[(int) $row['account_id'].'-'.$m] = [
                        'organization_id' => $org, 'account_id' => (int) $row['account_id'], 'year' => $year, 'month' => $m,
                        'amount' => Books::fmt($amount), 'created_at' => now(), 'updated_at' => now(),
                    ];
                }
            }
        }
        DB::transaction(function () use ($org, $year, $ids, $insert) {
            DB::table('acc_budgets')->where('organization_id', $org)->where('year', $year)->whereIn('account_id', $ids)->delete();
            foreach (array_chunk(array_values($insert), 200) as $chunk) {
                DB::table('acc_budgets')->insert($chunk);
            }
        });
    }

    /** Budget against actual. A month counts in full when the period touches it. */
    public function budgetReport(string $from, string $to): array
    {
        $org = $this->books->org;
        $start = Carbon::parse($from)->startOfMonth();
        $end = Carbon::parse($to)->startOfMonth();
        $wanted = [];
        for ($cursor = $start->copy(), $guard = 0; $cursor->lessThanOrEqualTo($end) && $guard < 240; $cursor->addMonth(), $guard++) {
            $wanted[$cursor->year.'-'.$cursor->month] = true;
        }
        $budget = [];
        $stored = DB::table('acc_budgets')->where('organization_id', $org)
            ->where('year', '>=', $start->year)->where('year', '<=', $end->year)->get();
        foreach ($stored as $b) {
            if (isset($wanted[(int) $b->year.'-'.(int) $b->month])) {
                $budget[(int) $b->account_id] = ($budget[(int) $b->account_id] ?? 0.0) + (float) $b->amount;
            }
        }
        $totals = $this->books->totals($from, $to);
        $rows = [];
        $sum = ['income' => ['budget' => 0.0, 'actual' => 0.0], 'expense' => ['budget' => 0.0, 'actual' => 0.0]];
        $accounts = DB::table('acc_accounts')->where('organization_id', $org)->whereIn('type', ['income', 'expense'])
            ->orderBy('code')->get();
        foreach ($accounts as $a) {
            $id = (int) $a->id;
            $t = $totals[$id] ?? ['debit' => 0.0, 'credit' => 0.0];
            $actual = Books::money($a->type === 'income' ? $t['credit'] - $t['debit'] : $t['debit'] - $t['credit']);
            $planned = Books::money($budget[$id] ?? 0);
            if (abs($actual) < 0.005 && $planned < 0.005) {
                continue;
            }
            // Positive is good news: more income than planned, or less spent.
            $variance = Books::money($a->type === 'income' ? $actual - $planned : $planned - $actual);
            $rows[] = [
                'id' => $id, 'code' => $a->code, 'name' => $a->name, 'type' => $a->type,
                'budget' => $planned, 'actual' => $actual, 'variance' => $variance,
                'used' => $planned > 0 ? round($actual / $planned * 100, 1) : null,
            ];
            $sum[$a->type]['budget'] += $planned;
            $sum[$a->type]['actual'] += $actual;
        }

        return [
            'from' => $from, 'to' => $to, 'rows' => $rows,
            'income_budget' => Books::money($sum['income']['budget']), 'income_actual' => Books::money($sum['income']['actual']),
            'expense_budget' => Books::money($sum['expense']['budget']), 'expense_actual' => Books::money($sum['expense']['actual']),
            'profit_budget' => Books::money($sum['income']['budget'] - $sum['expense']['budget']),
            'profit_actual' => Books::money($sum['income']['actual'] - $sum['expense']['actual']),
        ];
    }

    // --------------------------------------------------------------- cheques

    public function cheques(array $filters = []): array
    {
        $org = $this->books->org;
        $query = DB::table('acc_cheques')->where('organization_id', $org);
        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }
        if (! empty($filters['direction'])) {
            $query->where('direction', $filters['direction']);
        }
        $today = Books::now()->toDateString();
        $accounts = DB::table('acc_accounts')->where('organization_id', $org)->pluck('name', 'id');
        $rows = $query->orderByRaw("CASE WHEN status = 'pending' THEN 0 ELSE 1 END")->orderBy('cheque_date')->orderByDesc('id')
            ->limit(500)->get()->map(function ($c) use ($today, $accounts) {
                $due = Books::day($c->cheque_date);

                return [
                    'id' => (int) $c->id, 'direction' => $c->direction, 'cheque_no' => $c->cheque_no, 'bank_name' => $c->bank_name,
                    'cheque_date' => $due, 'entered_on' => Books::day($c->entered_on), 'amount' => Books::money($c->amount),
                    'party_type' => $c->party_type, 'party_id' => $c->party_id ? (int) $c->party_id : null,
                    'party_name' => $c->party_name, 'account' => $accounts[$c->account_id] ?? '',
                    'bank_account_id' => $c->bank_account_id ? (int) $c->bank_account_id : null,
                    'bank_account' => $c->bank_account_id ? ($accounts[$c->bank_account_id] ?? '') : null,
                    'status' => $c->status, 'due' => $c->status === 'pending' && $due <= $today,
                    'settled_on' => $c->settled_on ? Books::day($c->settled_on) : null,
                    'voucher_id' => $c->voucher_id ? (int) $c->voucher_id : null,
                    'settle_voucher_id' => $c->settle_voucher_id ? (int) $c->settle_voucher_id : null,
                    'notes' => $c->notes,
                ];
            })->all();

        $pending = DB::table('acc_cheques')->where('organization_id', $org)->where('status', 'pending')
            ->groupBy('direction')->selectRaw('direction, SUM(amount) AS total')->pluck('total', 'direction');

        return [
            'rows' => $rows,
            'pending_received' => Books::money($pending['received'] ?? 0),
            'pending_issued' => Books::money($pending['issued'] ?? 0),
        ];
    }

    public function createCheque(array $data, ?int $userId): int
    {
        $org = $this->books->org;
        $received = $data['direction'] === 'received';
        $amount = Books::money($data['amount']);
        if ($amount <= 0) {
            throw new BooksException('Enter the amount of the cheque.');
        }
        $partyType = ! empty($data['party_id']) ? (string) ($data['party_type'] ?? '') : null;
        $partyId = ! empty($data['party_id']) ? (int) $data['party_id'] : null;
        $name = isset($data['party_name']) ? trim((string) $data['party_name']) : '';
        if ($partyId !== null) {
            if (! $this->books->partyExists((string) $partyType, $partyId)) {
                throw new BooksException('That customer or supplier does not exist.');
            }
            $name = $this->books->partyNames([[$partyType, $partyId]])[$partyType.':'.$partyId] ?? $name;
        }

        if (! empty($data['account_id'])) {
            $account = DB::table('acc_accounts')->where('organization_id', $org)->where('id', (int) $data['account_id'])->first();
            if (! $account || ! $account->is_active) {
                throw new BooksException('Choose an active account for the cheque.');
            }
            $accountId = (int) $account->id;
        } elseif ($partyType === 'customer') {
            $accountId = $this->books->accountId('receivable');
        } elseif ($partyType === 'supplier') {
            $accountId = $this->books->accountId('payable');
        } else {
            throw new BooksException('Choose a customer or supplier, or the account the cheque is for.');
        }

        $bankId = null;
        if (! $received) {
            $bank = DB::table('acc_accounts')->where('organization_id', $org)->where('id', (int) ($data['bank_account_id'] ?? 0))
                ->where('kind', 'bank')->first();
            if (! $bank) {
                throw new BooksException('Choose the bank account the cheque is drawn on.');
            }
            $bankId = (int) $bank->id;
        }
        $entered = Books::day($data['date'] ?? null);
        $due = Books::day($data['cheque_date']);
        $holding = $this->books->accountId($received ? 'cheques_in_hand' : 'cheques_issued');
        $memo = 'Cheque '.trim((string) $data['cheque_no']).' dated '.$due;

        return DB::transaction(function () use ($data, $org, $received, $amount, $partyType, $partyId, $name, $accountId, $bankId, $entered, $due, $holding, $memo, $userId) {
            $id = (int) DB::table('acc_cheques')->insertGetId([
                'organization_id' => $org, 'direction' => $received ? 'received' : 'issued',
                'cheque_no' => trim((string) $data['cheque_no']), 'bank_name' => $data['bank_name'] ?? null,
                'cheque_date' => $due, 'entered_on' => $entered, 'amount' => Books::fmt($amount),
                'party_type' => $partyType, 'party_id' => $partyId, 'party_name' => $name !== '' ? $name : null,
                'account_id' => $accountId, 'bank_account_id' => $bankId, 'status' => 'pending',
                'notes' => $data['notes'] ?? null, 'created_by' => $userId, 'created_at' => now(), 'updated_at' => now(),
            ]);
            $voucherId = $this->books->post([
                'type' => 'cheque', 'date' => $entered, 'reference' => trim((string) $data['cheque_no']),
                'payee' => $name !== '' ? $name : null,
                'narration' => ($received ? 'Cheque received' : 'Cheque issued').($name !== '' ? ': '.$name : ''),
                'source_type' => 'cheque', 'source_id' => $id,
                'lines' => $received
                    ? [Books::line($holding, $amount, 0, null, null, $memo), Books::line($accountId, 0, $amount, $partyType, $partyId, $memo)]
                    : [Books::line($accountId, $amount, 0, $partyType, $partyId, $memo), Books::line($holding, 0, $amount, null, null, $memo)],
            ], $userId);
            DB::table('acc_cheques')->where('id', $id)->update(['voucher_id' => $voucherId]);

            return $id;
        });
    }

    private function pendingCheque(int $id): object
    {
        $cheque = DB::table('acc_cheques')->where('organization_id', $this->books->org)->where('id', $id)->first();
        if (! $cheque) {
            throw new BooksException('That cheque does not exist.');
        }
        if ($cheque->status !== 'pending') {
            throw new BooksException('That cheque is already '.$cheque->status.'.');
        }

        return $cheque;
    }

    /** The bank paid the cheque: money moves in or out of the bank account. */
    public function clearCheque(int $id, array $data, ?int $userId): void
    {
        $org = $this->books->org;
        $cheque = $this->pendingCheque($id);
        $date = Books::day($data['date'] ?? null);
        if ($date < Books::day($cheque->cheque_date)) {
            throw new BooksException('A cheque cannot clear before the date written on it ('.Books::day($cheque->cheque_date).').');
        }
        $received = $cheque->direction === 'received';
        $bankId = $received ? (int) ($data['bank_account_id'] ?? 0) : (int) $cheque->bank_account_id;
        $bank = DB::table('acc_accounts')->where('organization_id', $org)->where('id', $bankId)->whereIn('kind', ['bank', 'cash'])->first();
        if (! $bank) {
            throw new BooksException('Choose the bank account the cheque was paid into.');
        }
        $amount = Books::money($cheque->amount);
        $holding = $this->books->accountId($received ? 'cheques_in_hand' : 'cheques_issued');
        $memo = 'Cheque '.$cheque->cheque_no.' cleared';

        DB::transaction(function () use ($cheque, $id, $received, $bank, $amount, $holding, $memo, $date, $userId) {
            $voucherId = $this->books->post([
                'type' => 'cheque', 'date' => $date, 'reference' => $cheque->cheque_no, 'payee' => $cheque->party_name,
                'narration' => $memo.($cheque->party_name ? ': '.$cheque->party_name : ''),
                'source_type' => 'cheque_clear', 'source_id' => $id,
                'lines' => $received
                    ? [Books::line((int) $bank->id, $amount, 0, null, null, $memo), Books::line($holding, 0, $amount, null, null, $memo)]
                    : [Books::line($holding, $amount, 0, null, null, $memo), Books::line((int) $bank->id, 0, $amount, null, null, $memo)],
            ], $userId);
            DB::table('acc_cheques')->where('id', $id)->update([
                'status' => 'cleared', 'settled_on' => $date, 'settle_voucher_id' => $voucherId,
                'bank_account_id' => (int) $bank->id, 'updated_at' => now(),
            ]);
        });
    }

    /** The bank returned the cheque: the party owes (or is owed) the money again. */
    public function bounceCheque(int $id, array $data, ?int $userId): void
    {
        $cheque = $this->pendingCheque($id);
        $date = Books::day($data['date'] ?? null);
        $received = $cheque->direction === 'received';
        $amount = Books::money($cheque->amount);
        $holding = $this->books->accountId($received ? 'cheques_in_hand' : 'cheques_issued');
        $memo = 'Cheque '.$cheque->cheque_no.' returned unpaid';
        $partyType = $cheque->party_id ? $cheque->party_type : null;
        $partyId = $cheque->party_id ? (int) $cheque->party_id : null;

        DB::transaction(function () use ($cheque, $id, $received, $amount, $holding, $memo, $partyType, $partyId, $date, $userId) {
            $voucherId = $this->books->post([
                'type' => 'cheque', 'date' => $date, 'reference' => $cheque->cheque_no, 'payee' => $cheque->party_name,
                'narration' => $memo.($cheque->party_name ? ': '.$cheque->party_name : ''),
                'source_type' => 'cheque_bounce', 'source_id' => $id,
                'lines' => $received
                    ? [Books::line((int) $cheque->account_id, $amount, 0, $partyType, $partyId, $memo), Books::line($holding, 0, $amount, null, null, $memo)]
                    : [Books::line($holding, $amount, 0, null, null, $memo), Books::line((int) $cheque->account_id, 0, $amount, $partyType, $partyId, $memo)],
            ], $userId);
            DB::table('acc_cheques')->where('id', $id)->update([
                'status' => 'bounced', 'settled_on' => $date, 'settle_voucher_id' => $voucherId, 'updated_at' => now(),
            ]);
        });
    }

    /** Entered by mistake: the cheque and its voucher are withdrawn. */
    public function cancelCheque(int $id, ?int $userId): void
    {
        $cheque = $this->pendingCheque($id);
        if ($this->books->locked(Books::day($cheque->entered_on))) {
            throw new BooksException('The books are closed for the date this cheque was entered.');
        }
        DB::transaction(function () use ($cheque, $id, $userId) {
            if ($cheque->voucher_id) {
                $this->books->setVoid((int) $cheque->voucher_id, $userId, 'Cheque cancelled.');
            }
            DB::table('acc_cheques')->where('id', $id)->update(['status' => 'cancelled', 'updated_at' => now()]);
        });
    }

    // -------------------------------------------------------- reconciliation

    private function moneyAccount(int $accountId): object
    {
        $account = DB::table('acc_accounts')->where('organization_id', $this->books->org)->where('id', $accountId)
            ->whereIn('kind', ['bank', 'cash'])->first();
        if (! $account) {
            throw new BooksException('Choose a bank or cash account.');
        }

        return $account;
    }

    /**
     * The entries of a bank account set against its statement. A line is
     * uncleared as of $to when it has no cleared date, or a later one.
     */
    public function reconciliation(int $accountId, string $to, bool $all = false, ?string $from = null): array
    {
        $org = $this->books->org;
        $account = $this->moneyAccount($accountId);
        $base = fn () => DB::table('acc_lines')->where('acc_lines.organization_id', $org)->where('acc_lines.posted', true)
            ->where('acc_lines.account_id', $accountId)->where('acc_lines.date', '<=', $to);
        $open = fn ($query) => $query->where(function ($q) use ($to) {
            $q->whereNull('acc_lines.cleared_on')->orWhere('acc_lines.cleared_on', '>', $to);
        });

        $book = $base()->selectRaw('SUM(debit) AS debit_total, SUM(credit) AS credit_total')->first();
        $pending = $open($base())->selectRaw('SUM(debit) AS debit_total, SUM(credit) AS credit_total')->first();
        $bookBalance = Books::money((float) ($book->debit_total ?? 0) - (float) ($book->credit_total ?? 0));
        $deposits = Books::money($pending->debit_total ?? 0);
        $payments = Books::money($pending->credit_total ?? 0);

        $list = $base()->join('acc_vouchers', 'acc_vouchers.id', '=', 'acc_lines.voucher_id');
        if ($all) {
            $list->where('acc_lines.date', '>=', $from ?? Carbon::parse($to)->startOfMonth()->toDateString());
        } else {
            $open($list);
        }
        $lines = $list->orderBy('acc_lines.date')->orderBy('acc_lines.id')->limit(1000)
            ->get(['acc_lines.id', 'acc_lines.date', 'acc_lines.debit', 'acc_lines.credit', 'acc_lines.memo', 'acc_lines.cleared_on',
                'acc_vouchers.id as voucher_id', 'acc_vouchers.number', 'acc_vouchers.type', 'acc_vouchers.payee',
                'acc_vouchers.narration', 'acc_vouchers.reference'])
            ->map(fn ($l) => [
                'id' => (int) $l->id, 'date' => Books::day($l->date), 'voucher_id' => (int) $l->voucher_id,
                'number' => $l->number, 'type' => $l->type, 'details' => $l->payee ?: ($l->narration ?: $l->memo),
                'reference' => $l->reference, 'debit' => Books::money($l->debit), 'credit' => Books::money($l->credit),
                'cleared_on' => $l->cleared_on ? Books::day($l->cleared_on) : null,
            ])->all();

        return [
            'account' => ['id' => (int) $account->id, 'code' => $account->code, 'name' => $account->name],
            'to' => $to, 'book_balance' => $bookBalance,
            'uncleared_deposits' => $deposits, 'uncleared_payments' => $payments,
            // What the bank statement should show on that day.
            'cleared_balance' => Books::money($bookBalance - $deposits + $payments),
            'lines' => $lines,
        ];
    }

    /** Tick lines off against the statement, or untick them with a null date. */
    public function reconcile(int $accountId, array $lineIds, ?string $clearedOn): int
    {
        $this->moneyAccount($accountId);
        $ids = array_values(array_unique(array_map('intval', $lineIds)));
        if ($ids === []) {
            return 0;
        }

        return DB::table('acc_lines')->where('organization_id', $this->books->org)->where('account_id', $accountId)
            ->where('posted', true)->whereIn('id', $ids)
            ->update(['cleared_on' => $clearedOn !== null ? Books::day($clearedOn) : null]);
    }

    // --------------------------------------------------------------- payroll

    /** [first day, last day, days in the month] of a YYYY-MM month. */
    private function monthRange(string $month): array
    {
        $start = Carbon::createFromFormat('Y-m-d', $month.'-01')->startOfDay();

        return [$start->toDateString(), $start->copy()->endOfMonth()->toDateString(), (int) $start->daysInMonth];
    }

    /** Every working employee with the mark of one day. */
    public function attendance(string $date): array
    {
        $org = $this->books->org;
        $date = Books::day($date);
        $marks = DB::table('acc_attendance')->where('organization_id', $org)->where('date', $date)->get()->keyBy('employee_id');
        $rows = [];
        foreach (DB::table('acc_employees')->where('organization_id', $org)->orderBy('name')->get() as $e) {
            $mark = $marks[$e->id] ?? null;
            if (! $e->is_active && ! $mark) {
                continue;
            }
            $rows[] = [
                'employee_id' => (int) $e->id, 'name' => $e->name, 'designation' => $e->designation,
                'status' => $mark->status ?? '', 'note' => $mark->note ?? '',
            ];
        }

        return ['date' => $date, 'rows' => $rows];
    }

    /** @param  list<array{employee_id: mixed, status?: ?string, note?: ?string}>  $rows */
    public function saveAttendance(string $date, array $rows): void
    {
        $org = $this->books->org;
        $date = Books::day($date);
        $ids = array_values(array_unique(array_map(fn ($r) => (int) $r['employee_id'], $rows)));
        if ($ids === []) {
            return;
        }
        $known = DB::table('acc_employees')->where('organization_id', $org)->whereIn('id', $ids)->count();
        if ($known !== count($ids)) {
            throw new BooksException('An attendance row names an employee that does not exist.');
        }
        $insert = [];
        foreach ($rows as $row) {
            $status = (string) ($row['status'] ?? '');
            if ($status === '') {
                continue;
            }
            $insert[(int) $row['employee_id']] = [
                'organization_id' => $org, 'employee_id' => (int) $row['employee_id'], 'date' => $date, 'status' => $status,
                'note' => isset($row['note']) && $row['note'] !== '' ? mb_substr((string) $row['note'], 0, 120) : null,
            ];
        }
        DB::transaction(function () use ($org, $date, $ids, $insert) {
            DB::table('acc_attendance')->where('organization_id', $org)->where('date', $date)->whereIn('employee_id', $ids)->delete();
            if ($insert !== []) {
                DB::table('acc_attendance')->insert(array_values($insert));
            }
        });
    }

    /** @return array<int, array<string, int>> employee id => status => days */
    private function attendanceCounts(string $from, string $to): array
    {
        $counts = [];
        $rows = DB::table('acc_attendance')->where('organization_id', $this->books->org)
            ->where('date', '>=', $from)->where('date', '<=', $to)
            ->groupBy('employee_id', 'status')->selectRaw('employee_id, status, COUNT(*) AS days')->get();
        foreach ($rows as $row) {
            $counts[(int) $row->employee_id][(string) $row->status] = (int) $row->days;
        }

        return $counts;
    }

    /** The month's payroll: attendance, a suggested payslip, and the payslip once posted. */
    public function payroll(string $month): array
    {
        $org = $this->books->org;
        [$from, $to, $days] = $this->monthRange($month);
        $counts = $this->attendanceCounts($from, $to);
        $slips = DB::table('acc_payslips')->where('organization_id', $org)->where('month', $month)
            ->where('status', 'posted')->get()->keyBy('employee_id');
        $accounts = DB::table('acc_accounts')->where('organization_id', $org)->pluck('name', 'id');
        $vouchers = DB::table('acc_vouchers')->where('organization_id', $org)
            ->whereIn('id', $slips->pluck('voucher_id')->filter()->all())->pluck('number', 'id');

        $rows = [];
        foreach ((new Registers($this->books))->employees() as $e) {
            $slip = $slips[$e['id']] ?? null;
            if (! $e['is_active'] && ! $slip) {
                continue;
            }
            $c = $counts[$e['id']] ?? [];
            $absent = ($c['absent'] ?? 0) + 0.5 * ($c['half'] ?? 0);
            $present = ($c['present'] ?? 0) + 0.5 * ($c['half'] ?? 0);
            $deduction = $days > 0 ? Books::money($e['salary'] / $days * $absent) : 0.0;
            $earned = Books::money($e['salary'] + $e['allowance'] - $deduction);
            $tax = min($e['tax'], max(0.0, $earned));
            $rows[] = [
                'employee_id' => $e['id'], 'name' => $e['name'], 'code' => $e['code'], 'designation' => $e['designation'],
                'national_id' => $e['national_id'], 'advance' => $e['advance'],
                'attendance' => [
                    'present' => $present, 'absent' => $absent, 'leave' => (float) ($c['leave'] ?? 0),
                    'holiday' => (float) ($c['holiday'] ?? 0), 'marked' => array_sum($c),
                ],
                'suggested' => [
                    'basic' => $e['salary'], 'allowances' => $e['allowance'], 'overtime' => 0.0,
                    'absent_deduction' => $deduction, 'other_deduction' => 0.0, 'tax' => Books::money($tax),
                    'deduct_advance' => Books::money(max(0.0, min($e['advance'], $earned - $tax))),
                ],
                'payslip' => $slip ? [
                    'id' => (int) $slip->id, 'paid_on' => Books::day($slip->paid_on), 'days' => (int) $slip->days,
                    'present' => (float) $slip->present, 'absent' => (float) $slip->absent, 'leave' => (float) $slip->leave_days,
                    'basic' => Books::money($slip->basic), 'allowances' => Books::money($slip->allowances),
                    'overtime' => Books::money($slip->overtime), 'absent_deduction' => Books::money($slip->absent_deduction),
                    'other_deduction' => Books::money($slip->other_deduction), 'tax' => Books::money($slip->tax),
                    'advance_recovered' => Books::money($slip->advance_recovered), 'net' => Books::money($slip->net),
                    'paid_from' => $accounts[$slip->account_id] ?? '', 'voucher_id' => $slip->voucher_id ? (int) $slip->voucher_id : null,
                    'voucher' => $slip->voucher_id ? ($vouchers[$slip->voucher_id] ?? null) : null, 'notes' => $slip->notes,
                ] : null,
            ];
        }

        return ['month' => $month, 'days' => $days, 'rows' => $rows];
    }

    public function createPayslip(array $data, ?int $userId): int
    {
        $org = $this->books->org;
        $month = (string) $data['month'];
        [$from, $to, $days] = $this->monthRange($month);
        $employee = DB::table('acc_employees')->where('organization_id', $org)->where('id', (int) $data['employee_id'])->first();
        if (! $employee) {
            throw new BooksException('That employee does not exist.');
        }
        $exists = DB::table('acc_payslips')->where('organization_id', $org)->where('employee_id', (int) $employee->id)
            ->where('month', $month)->where('status', 'posted')->exists();
        if ($exists) {
            throw new BooksException($employee->name.' already has a payslip for '.$month.'. Cancel it first to make a new one.');
        }
        $basic = Books::money($data['basic'] ?? 0);
        $allowances = Books::money($data['allowances'] ?? 0);
        $overtime = Books::money($data['overtime'] ?? 0);
        $absentDeduction = Books::money($data['absent_deduction'] ?? 0);
        $otherDeduction = Books::money($data['other_deduction'] ?? 0);
        $tax = Books::money($data['tax'] ?? 0);
        $advance = Books::money($data['deduct_advance'] ?? 0);
        // What the employee earned this month: the cost to the business.
        $earned = Books::money($basic + $allowances + $overtime - $absentDeduction - $otherDeduction);
        $net = Books::money($earned - $tax - $advance);
        if ($earned <= 0) {
            throw new BooksException('The pay after deductions must be above zero.');
        }
        if ($net < 0) {
            throw new BooksException('Tax and the advance recovered cannot be more than the pay.');
        }
        $money = DB::table('acc_accounts')->where('organization_id', $org)->where('id', (int) $data['account_id'])
            ->whereIn('kind', ['cash', 'bank'])->first();
        if (! $money) {
            throw new BooksException('Choose the cash or bank account the salary is paid from.');
        }
        $c = $this->attendanceCounts($from, $to)[(int) $employee->id] ?? [];
        $paidOn = Books::day($data['date'] ?? null);
        $id = (int) $employee->id;

        $lines = [Books::line($this->books->accountId('salaries'), $earned, 0, 'employee', $id, 'Salary '.$month)];
        if ($tax > 0) {
            $lines[] = Books::line($this->books->accountId('payroll_tax'), 0, $tax, null, null, 'Tax deducted: '.$employee->name);
        }
        if ($advance > 0) {
            $lines[] = Books::line($this->books->accountId('advances'), 0, $advance, 'employee', $id, 'Advance recovered');
        }
        if ($net > 0) {
            $lines[] = Books::line((int) $money->id, 0, $net, null, null, 'Net pay '.$month);
        }
        if (count($lines) < 2) {
            throw new BooksException('The payslip has nothing to post.');
        }

        return DB::transaction(function () use ($data, $org, $employee, $month, $days, $c, $paidOn, $money, $basic, $allowances, $overtime, $absentDeduction, $otherDeduction, $tax, $advance, $net, $lines, $userId) {
            $slipId = (int) DB::table('acc_payslips')->insertGetId([
                'organization_id' => $org, 'employee_id' => (int) $employee->id, 'month' => $month, 'paid_on' => $paidOn,
                'account_id' => (int) $money->id, 'days' => $days,
                'present' => ($c['present'] ?? 0) + 0.5 * ($c['half'] ?? 0),
                'absent' => ($c['absent'] ?? 0) + 0.5 * ($c['half'] ?? 0),
                'leave_days' => $c['leave'] ?? 0,
                'basic' => Books::fmt($basic), 'allowances' => Books::fmt($allowances), 'overtime' => Books::fmt($overtime),
                'absent_deduction' => Books::fmt($absentDeduction), 'other_deduction' => Books::fmt($otherDeduction),
                'tax' => Books::fmt($tax), 'advance_recovered' => Books::fmt($advance), 'net' => Books::fmt($net),
                'status' => 'posted', 'notes' => $data['notes'] ?? null, 'created_by' => $userId,
                'created_at' => now(), 'updated_at' => now(),
            ]);
            $voucherId = $this->books->post([
                'type' => 'salary', 'date' => $paidOn, 'payee' => $employee->name,
                'narration' => 'Payslip '.$month.': '.$employee->name,
                'source_type' => 'payslip', 'source_id' => $slipId, 'lines' => $lines,
            ], $userId);
            DB::table('acc_payslips')->where('id', $slipId)->update(['voucher_id' => $voucherId]);

            return $slipId;
        });
    }

    public function voidPayslip(int $id, ?int $userId): void
    {
        $org = $this->books->org;
        $slip = DB::table('acc_payslips')->where('organization_id', $org)->where('id', $id)->first();
        if (! $slip || $slip->status !== 'posted') {
            throw new BooksException('That payslip does not exist or is already cancelled.');
        }
        if ($this->books->locked(Books::day($slip->paid_on))) {
            throw new BooksException('The books are closed for the date this payslip was paid.');
        }
        DB::transaction(function () use ($slip, $id, $userId) {
            if ($slip->voucher_id) {
                $this->books->setVoid((int) $slip->voucher_id, $userId, 'Payslip cancelled.');
            }
            DB::table('acc_payslips')->where('id', $id)->update(['status' => 'void', 'updated_at' => now()]);
        });
    }
}
