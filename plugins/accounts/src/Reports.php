<?php

declare(strict_types=1);

namespace Plugins\Accounts;

use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

/** Read-only figures drawn from posted ledger lines. */
final class Reports
{
    private ?array $accounts = null;

    public function __construct(private readonly Books $books) {}

    /** @return array<int, object> */
    private function accounts(): array
    {
        if ($this->accounts === null) {
            $this->accounts = DB::table('acc_accounts')->where('organization_id', $this->books->org)
                ->orderBy('code')->get()->keyBy('id')->all();
        }

        return $this->accounts;
    }

    private function lines()
    {
        return DB::table('acc_lines')->where('acc_lines.organization_id', $this->books->org)->where('acc_lines.posted', true);
    }

    public function trialBalance(?string $from, string $to): array
    {
        $opening = $from !== null ? $this->books->totals($from, null, true) : [];
        $period = $this->books->totals($from, $to);
        $rows = [];
        $sum = ['opening' => 0.0, 'debit' => 0.0, 'credit' => 0.0, 'closing_debit' => 0.0, 'closing_credit' => 0.0];

        foreach ($this->accounts() as $id => $a) {
            $o = isset($opening[$id]) ? $opening[$id]['debit'] - $opening[$id]['credit'] : 0.0;
            $d = $period[$id]['debit'] ?? 0.0;
            $c = $period[$id]['credit'] ?? 0.0;
            $closing = Books::money($o + $d - $c);
            if (abs($o) < 0.005 && abs($d) < 0.005 && abs($c) < 0.005) {
                continue;
            }
            $rows[] = [
                'id' => (int) $id, 'code' => $a->code, 'name' => $a->name, 'type' => $a->type,
                'opening' => Books::money($o), 'debit' => Books::money($d), 'credit' => Books::money($c),
                'closing_debit' => $closing > 0 ? $closing : 0.0, 'closing_credit' => $closing < 0 ? -$closing : 0.0,
            ];
            $sum['opening'] += $o;
            $sum['debit'] += $d;
            $sum['credit'] += $c;
            $sum['closing_debit'] += $closing > 0 ? $closing : 0.0;
            $sum['closing_credit'] += $closing < 0 ? -$closing : 0.0;
        }

        return ['from' => $from, 'to' => $to, 'rows' => $rows, 'totals' => array_map(Books::money(...), $sum)];
    }

    public function profitLoss(string $from, string $to): array
    {
        $totals = $this->books->totals($from, $to);
        $income = [];
        $cost = [];
        $expenses = [];
        foreach ($this->accounts() as $id => $a) {
            if (! isset($totals[$id]) || ! in_array($a->type, ['income', 'expense'], true)) {
                continue;
            }
            $amount = Books::money($a->type === 'income'
                ? $totals[$id]['credit'] - $totals[$id]['debit']
                : $totals[$id]['debit'] - $totals[$id]['credit']);
            if (abs($amount) < 0.005) {
                continue;
            }
            $row = ['id' => (int) $id, 'code' => $a->code, 'name' => $a->name, 'amount' => $amount];
            if ($a->type === 'income') {
                $income[] = $row;
            } elseif ($a->kind === 'cogs') {
                $cost[] = $row;
            } else {
                $expenses[] = $row;
            }
        }
        $sum = fn (array $rows) => Books::money(array_sum(array_column($rows, 'amount')));
        $gross = Books::money($sum($income) - $sum($cost));

        return [
            'from' => $from, 'to' => $to,
            'income' => $income, 'cost' => $cost, 'expenses' => $expenses,
            'total_income' => $sum($income), 'total_cost' => $sum($cost), 'gross_profit' => $gross,
            'total_expenses' => $sum($expenses), 'net_profit' => Books::money($gross - $sum($expenses)),
        ];
    }

    public function balanceSheet(string $asOf): array
    {
        $totals = $this->books->totals(null, $asOf);
        $sections = ['asset' => [], 'liability' => [], 'equity' => []];
        $earnings = 0.0;
        foreach ($this->accounts() as $id => $a) {
            if (! isset($totals[$id])) {
                continue;
            }
            $net = $totals[$id]['debit'] - $totals[$id]['credit'];
            if ($a->type === 'income' || $a->type === 'expense') {
                $earnings -= $net;

                continue;
            }
            $amount = Books::money($a->type === 'asset' ? $net : -$net);
            if (abs($amount) < 0.005) {
                continue;
            }
            $sections[$a->type][] = ['id' => (int) $id, 'code' => $a->code, 'name' => $a->name, 'amount' => $amount];
        }
        $earnings = Books::money($earnings);
        if (abs($earnings) >= 0.005) {
            $sections['equity'][] = ['id' => null, 'code' => '', 'name' => 'Profit to date (retained earnings)', 'amount' => $earnings];
        }
        $sum = fn (array $rows) => Books::money(array_sum(array_column($rows, 'amount')));

        return [
            'as_of' => $asOf,
            'assets' => $sections['asset'], 'liabilities' => $sections['liability'], 'equity' => $sections['equity'],
            'total_assets' => $sum($sections['asset']), 'total_liabilities' => $sum($sections['liability']),
            'total_equity' => $sum($sections['equity']),
            'balanced' => abs($sum($sections['asset']) - $sum($sections['liability']) - $sum($sections['equity'])) < 0.01,
        ];
    }

    /** One account's entries with a running balance. */
    public function ledger(int $accountId, ?string $from, string $to, ?string $partyType = null, ?int $partyId = null): array
    {
        $account = $this->accounts()[$accountId] ?? null;
        if (! $account) {
            throw new BooksException('That account does not exist.');
        }
        $scope = function ($query) use ($accountId, $partyType, $partyId) {
            $query->where('acc_lines.account_id', $accountId);
            if ($partyType !== null && $partyId !== null) {
                $query->where('acc_lines.party_type', $partyType)->where('acc_lines.party_id', $partyId);
            }
        };

        return ['account' => ['id' => $accountId, 'code' => $account->code, 'name' => $account->name, 'type' => $account->type]]
            + $this->statement($scope, $from, $to, false);
    }

    /** Everything booked against one customer, supplier or employee. */
    public function partyLedger(string $partyType, int $partyId, ?string $from, string $to): array
    {
        $names = $this->books->partyNames([[$partyType, $partyId]]);
        $scope = fn ($query) => $query->where('acc_lines.party_type', $partyType)->where('acc_lines.party_id', $partyId);

        return ['party' => ['type' => $partyType, 'id' => $partyId, 'name' => $names[$partyType.':'.$partyId] ?? '']]
            + $this->statement($scope, $from, $to, true);
    }

    private function statement(callable $scope, ?string $from, string $to, bool $withAccount): array
    {
        $opening = 0.0;
        if ($from !== null) {
            $before = $this->lines()->where($scope)->where('acc_lines.date', '<', $from)
                ->selectRaw('SUM(acc_lines.debit) AS debit_total, SUM(acc_lines.credit) AS credit_total')->first();
            $opening = (float) ($before->debit_total ?? 0) - (float) ($before->credit_total ?? 0);
        }

        $query = $this->lines()->where($scope)
            ->join('acc_vouchers', 'acc_vouchers.id', '=', 'acc_lines.voucher_id')
            ->where('acc_lines.date', '<=', $to);
        if ($from !== null) {
            $query->where('acc_lines.date', '>=', $from);
        }
        $lines = $query->orderBy('acc_lines.date')->orderBy('acc_lines.id')->limit(5000)->get([
            'acc_lines.id', 'acc_lines.date', 'acc_lines.debit', 'acc_lines.credit', 'acc_lines.memo',
            'acc_lines.account_id', 'acc_lines.party_type', 'acc_lines.party_id',
            'acc_vouchers.id as voucher_id', 'acc_vouchers.number', 'acc_vouchers.type',
            'acc_vouchers.narration', 'acc_vouchers.payee',
        ]);
        $names = $withAccount ? [] : $this->books->partyNames($lines->map(fn ($l) => [$l->party_type, $l->party_id])->all());

        $balance = $opening;
        $debit = 0.0;
        $credit = 0.0;
        $rows = [];
        foreach ($lines as $l) {
            $balance += (float) $l->debit - (float) $l->credit;
            $debit += (float) $l->debit;
            $credit += (float) $l->credit;
            $account = $this->accounts()[(int) $l->account_id] ?? null;
            $rows[] = [
                'date' => Books::day($l->date), 'voucher_id' => (int) $l->voucher_id, 'number' => $l->number,
                'type' => $l->type, 'text' => $l->memo ?: ($l->narration ?: $l->payee),
                'account' => $withAccount && $account ? $account->name : null,
                'party' => $l->party_id ? ($names[$l->party_type.':'.$l->party_id] ?? null) : null,
                'debit' => Books::money($l->debit), 'credit' => Books::money($l->credit),
                'balance' => Books::money($balance),
            ];
        }

        return [
            'from' => $from, 'to' => $to, 'opening' => Books::money($opening), 'rows' => $rows,
            'debit' => Books::money($debit), 'credit' => Books::money($credit), 'closing' => Books::money($balance),
        ];
    }

    /**
     * What each party owes (receivable) or is owed (payable), aged by the
     * date of the unpaid charge. Settlements pay off the oldest charge first.
     */
    public function partyBalances(string $kind, string $asOf): array
    {
        $receivable = $kind === 'receivable';
        $accountId = $this->books->accountId($receivable ? 'receivable' : 'payable');
        $lines = $this->lines()->where('account_id', $accountId)->where('date', '<=', $asOf)
            ->orderBy('date')->orderBy('id')->get(['date', 'debit', 'credit', 'party_type', 'party_id']);

        $parties = [];
        foreach ($lines as $l) {
            $key = $l->party_id ? $l->party_type.':'.$l->party_id : 'none';
            $charge = (float) ($receivable ? $l->debit : $l->credit);
            $settle = (float) ($receivable ? $l->credit : $l->debit);
            $parties[$key] ??= ['type' => $l->party_id ? $l->party_type : null, 'id' => $l->party_id ? (int) $l->party_id : null, 'charges' => [], 'settled' => 0.0];
            if ($charge > 0) {
                $parties[$key]['charges'][] = [Books::day($l->date), $charge];
            }
            $parties[$key]['settled'] += $settle;
        }

        $names = $this->books->partyNames(array_map(fn ($p) => [$p['type'], $p['id']], array_values($parties)));
        $today = Carbon::parse($asOf);
        $rows = [];
        $sum = ['balance' => 0.0, 'b0' => 0.0, 'b30' => 0.0, 'b60' => 0.0, 'b90' => 0.0];
        foreach ($parties as $key => $p) {
            $left = $p['settled'];
            $buckets = ['b0' => 0.0, 'b30' => 0.0, 'b60' => 0.0, 'b90' => 0.0];
            foreach ($p['charges'] as [$date, $amount]) {
                $paid = min($left, $amount);
                $left -= $paid;
                $open = $amount - $paid;
                if ($open < 0.005) {
                    continue;
                }
                $age = (int) Carbon::parse($date)->diffInDays($today);
                $buckets[$age <= 30 ? 'b0' : ($age <= 60 ? 'b30' : ($age <= 90 ? 'b60' : 'b90'))] += $open;
            }
            // More settled than charged: an advance or overpayment.
            $balance = array_sum($buckets) - $left;
            if (abs($balance) < 0.005) {
                continue;
            }
            $row = [
                'type' => $p['type'], 'id' => $p['id'],
                'name' => $p['id'] ? ($names[$key] ?? 'Unknown') : ($receivable ? 'Walk-in and unnamed customers' : 'Unnamed suppliers'),
                'balance' => Books::money($balance),
            ] + array_map(Books::money(...), $buckets);
            $rows[] = $row;
            $sum['balance'] += $balance;
            foreach ($buckets as $bucket => $value) {
                $sum[$bucket] += $value;
            }
        }
        usort($rows, fn ($a, $b) => $b['balance'] <=> $a['balance']);

        return ['kind' => $kind, 'as_of' => $asOf, 'rows' => $rows, 'totals' => array_map(Books::money(...), $sum)];
    }

    /** Cash and bank: per account, and day by day. */
    public function cashBank(string $from, string $to): array
    {
        $ids = [];
        foreach ($this->accounts() as $id => $a) {
            if (in_array($a->kind, ['cash', 'bank'], true)) {
                $ids[] = (int) $id;
            }
        }
        $opening = $this->books->totals($from, null, true);
        $period = $this->books->totals($from, $to);
        $accounts = [];
        $start = 0.0;
        foreach ($ids as $id) {
            $a = $this->accounts()[$id];
            $o = isset($opening[$id]) ? $opening[$id]['debit'] - $opening[$id]['credit'] : 0.0;
            $in = $period[$id]['debit'] ?? 0.0;
            $out = $period[$id]['credit'] ?? 0.0;
            $start += $o;
            $accounts[] = [
                'id' => $id, 'code' => $a->code, 'name' => $a->name, 'kind' => $a->kind,
                'opening' => Books::money($o), 'received' => Books::money($in), 'paid' => Books::money($out),
                'closing' => Books::money($o + $in - $out),
            ];
        }

        $days = [];
        if ($ids !== []) {
            $daily = $this->lines()->whereIn('account_id', $ids)->where('date', '>=', $from)->where('date', '<=', $to)
                ->selectRaw('date, SUM(debit) AS debit_total, SUM(credit) AS credit_total')
                ->groupBy('date')->orderBy('date')->get();
            $balance = $start;
            foreach ($daily as $d) {
                $open = $balance;
                $balance += (float) $d->debit_total - (float) $d->credit_total;
                $days[] = [
                    'date' => Books::day($d->date), 'opening' => Books::money($open),
                    'received' => Books::money($d->debit_total), 'paid' => Books::money($d->credit_total),
                    'closing' => Books::money($balance),
                ];
            }
        }

        return ['from' => $from, 'to' => $to, 'accounts' => $accounts, 'days' => $days];
    }

    /** Income or expenses by account and by month. */
    public function byAccount(string $type, string $from, string $to): array
    {
        $ids = [];
        foreach ($this->accounts() as $id => $a) {
            if ($a->type === $type) {
                $ids[] = (int) $id;
            }
        }
        $rows = [];
        $months = [];
        $total = 0.0;
        if ($ids !== []) {
            $daily = $this->lines()->whereIn('account_id', $ids)->where('date', '>=', $from)->where('date', '<=', $to)
                ->selectRaw('account_id, date, SUM(debit) AS debit_total, SUM(credit) AS credit_total')
                ->groupBy('account_id', 'date')->get();
            foreach ($daily as $d) {
                $amount = $type === 'income'
                    ? (float) $d->credit_total - (float) $d->debit_total
                    : (float) $d->debit_total - (float) $d->credit_total;
                $id = (int) $d->account_id;
                $rows[$id] = ($rows[$id] ?? 0.0) + $amount;
                $month = substr(Books::day($d->date), 0, 7);
                $months[$month] = ($months[$month] ?? 0.0) + $amount;
                $total += $amount;
            }
        }
        ksort($months);
        $out = [];
        foreach ($rows as $id => $amount) {
            if (abs($amount) < 0.005) {
                continue;
            }
            $a = $this->accounts()[$id];
            $out[] = ['id' => $id, 'code' => $a->code, 'name' => $a->name, 'amount' => Books::money($amount)];
        }
        usort($out, fn ($a, $b) => $b['amount'] <=> $a['amount']);

        return [
            'type' => $type, 'from' => $from, 'to' => $to, 'rows' => $out, 'total' => Books::money($total),
            'months' => array_map(fn ($m, $v) => ['month' => $m, 'amount' => Books::money($v)], array_keys($months), array_values($months)),
        ];
    }

    /** Sales (receivable account) or purchases (payable account) by party and by day. */
    public function trade(string $kind, string $from, string $to): array
    {
        $sales = $kind === 'sales';
        $accountId = $this->books->accountId($sales ? 'receivable' : 'payable');
        $types = $sales ? ['sales', 'sales_return'] : ['purchase', 'purchase_return'];
        $lines = $this->lines()->join('acc_vouchers', 'acc_vouchers.id', '=', 'acc_lines.voucher_id')
            ->where('acc_lines.account_id', $accountId)->whereIn('acc_vouchers.type', $types)
            ->where('acc_lines.date', '>=', $from)->where('acc_lines.date', '<=', $to)
            ->get(['acc_lines.date', 'acc_lines.debit', 'acc_lines.credit', 'acc_lines.party_type', 'acc_lines.party_id', 'acc_vouchers.type']);

        $parties = [];
        $days = [];
        $gross = 0.0;
        $returns = 0.0;
        $count = 0;
        foreach ($lines as $l) {
            $isReturn = str_ends_with($l->type, '_return');
            $amount = $sales
                ? ($isReturn ? (float) $l->credit : (float) $l->debit)
                : ($isReturn ? (float) $l->debit : (float) $l->credit);
            $key = $l->party_id ? $l->party_type.':'.$l->party_id : 'none';
            $parties[$key] ??= ['type' => $l->party_id ? $l->party_type : null, 'id' => $l->party_id ? (int) $l->party_id : null, 'gross' => 0.0, 'returns' => 0.0, 'count' => 0];
            $day = Books::day($l->date);
            $days[$day] ??= ['date' => $day, 'gross' => 0.0, 'returns' => 0.0];
            if ($isReturn) {
                $parties[$key]['returns'] += $amount;
                $days[$day]['returns'] += $amount;
                $returns += $amount;
            } else {
                $parties[$key]['gross'] += $amount;
                $parties[$key]['count']++;
                $days[$day]['gross'] += $amount;
                $gross += $amount;
                $count++;
            }
        }
        $names = $this->books->partyNames(array_map(fn ($p) => [$p['type'], $p['id']], array_values($parties)));
        $rows = [];
        foreach ($parties as $key => $p) {
            $rows[] = [
                'type' => $p['type'], 'id' => $p['id'],
                'name' => $p['id'] ? ($names[$key] ?? 'Unknown') : ($sales ? 'Walk-in and unnamed customers' : 'Unnamed suppliers'),
                'count' => $p['count'], 'gross' => Books::money($p['gross']), 'returns' => Books::money($p['returns']),
                'net' => Books::money($p['gross'] - $p['returns']),
            ];
        }
        usort($rows, fn ($a, $b) => $b['net'] <=> $a['net']);
        ksort($days);

        return [
            'kind' => $kind, 'from' => $from, 'to' => $to, 'rows' => $rows,
            'days' => array_map(fn ($d) => ['date' => $d['date'], 'gross' => Books::money($d['gross']), 'returns' => Books::money($d['returns']), 'net' => Books::money($d['gross'] - $d['returns'])], array_values($days)),
            'gross' => Books::money($gross), 'returns' => Books::money($returns),
            'net' => Books::money($gross - $returns), 'count' => $count,
        ];
    }

    public function tax(string $from, string $to): array
    {
        $totals = $this->books->totals($from, $to);
        $out = $totals[$this->books->accountId('output_tax')] ?? ['debit' => 0.0, 'credit' => 0.0];
        $in = $totals[$this->books->accountId('input_tax')] ?? ['debit' => 0.0, 'credit' => 0.0];
        $output = Books::money($out['credit'] - $out['debit']);
        $input = Books::money($in['debit'] - $in['credit']);

        return ['from' => $from, 'to' => $to, 'output' => $output, 'input' => $input, 'payable' => Books::money($output - $input)];
    }

    /** Every posted voucher in the period with its lines. */
    public function dayBook(string $from, string $to): array
    {
        $vouchers = DB::table('acc_vouchers')->where('organization_id', $this->books->org)->where('status', 'posted')
            ->where('date', '>=', $from)->where('date', '<=', $to)->orderBy('date')->orderBy('id')->limit(1000)->get();
        $lines = $vouchers->isEmpty() ? collect() : DB::table('acc_lines')->whereIn('voucher_id', $vouchers->pluck('id')->all())
            ->orderBy('id')->get()->groupBy('voucher_id');
        $names = $this->books->partyNames($lines->flatten(1)->map(fn ($l) => [$l->party_type, $l->party_id])->all());

        $rows = [];
        $total = 0.0;
        foreach ($vouchers as $v) {
            $total += (float) $v->amount;
            $rows[] = $this->books->voucherRow($v) + [
                'lines' => collect($lines[$v->id] ?? [])->map(function ($l) use ($names) {
                    $a = $this->accounts()[(int) $l->account_id] ?? null;

                    return [
                        'account' => $a ? $a->code.' '.$a->name : '',
                        'party' => $l->party_id ? ($names[$l->party_type.':'.$l->party_id] ?? null) : null,
                        'debit' => Books::money($l->debit), 'credit' => Books::money($l->credit), 'memo' => $l->memo,
                    ];
                })->all(),
            ];
        }

        return ['from' => $from, 'to' => $to, 'rows' => $rows, 'total' => Books::money($total)];
    }

    public function dashboard(): array
    {
        $today = Carbon::now()->toDateString();
        $monthStart = Carbon::now()->startOfMonth()->toDateString();
        $startMonth = $this->books->settings()['fiscal_start_month'];
        $year = Carbon::now()->month >= $startMonth ? Carbon::now()->year : Carbon::now()->year - 1;
        $yearStart = Carbon::create($year, $startMonth, 1)->toDateString();

        $totals = $this->books->totals(null, $today);
        $net = fn (int $id) => isset($totals[$id]) ? $totals[$id]['debit'] - $totals[$id]['credit'] : 0.0;
        $money = [];
        $cash = 0.0;
        $bank = 0.0;
        foreach ($this->accounts() as $id => $a) {
            if (! in_array($a->kind, ['cash', 'bank'], true)) {
                continue;
            }
            $balance = Books::money($net((int) $id));
            $money[] = ['id' => (int) $id, 'name' => $a->name, 'kind' => $a->kind, 'balance' => $balance];
            if ($a->kind === 'cash') {
                $cash += $balance;
            } else {
                $bank += $balance;
            }
        }
        $month = $this->profitLoss($monthStart, $today);
        $ytd = $this->profitLoss($yearStart, $today);

        $trend = [];
        for ($i = 5; $i >= 0; $i--) {
            $start = Carbon::now()->startOfMonth()->subMonths($i);
            $pl = $this->profitLoss($start->toDateString(), $start->copy()->endOfMonth()->toDateString());
            $trend[] = [
                'month' => $start->format('Y-m'), 'income' => $pl['total_income'],
                'expenses' => Books::money($pl['total_cost'] + $pl['total_expenses']), 'profit' => $pl['net_profit'],
            ];
        }

        return [
            'cash' => Books::money($cash), 'bank' => Books::money($bank), 'money' => $money,
            'receivable' => Books::money($net($this->books->accountId('receivable'))),
            'payable' => Books::money(-$net($this->books->accountId('payable'))),
            'inventory' => Books::money($net($this->books->accountId('inventory'))),
            'month' => ['income' => $month['total_income'], 'expenses' => Books::money($month['total_cost'] + $month['total_expenses']), 'profit' => $month['net_profit']],
            'year' => ['from' => $yearStart, 'income' => $ytd['total_income'], 'profit' => $ytd['net_profit']],
            'trend' => $trend,
            'recent' => $this->books->vouchers(['status' => 'posted'], 1, 8)['rows'],
        ];
    }
}
