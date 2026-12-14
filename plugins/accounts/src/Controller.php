<?php

declare(strict_types=1);

namespace Plugins\Accounts;

use App\Domains\Approvals\Services\ApprovalService;
use App\Domains\Platform\Exceptions\BusinessRuleException;
use App\Services\WarehouseAccessService;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

/** JSON endpoints behind the Accounts page. */
final class Controller
{
    private function books(Request $request): Books
    {
        $books = new Books((int) $request->user()->organization_id);
        $books->ensureChart();

        return $books;
    }

    /** Turn a broken rule into a 422 the page can show. */
    private function guard(callable $work): JsonResponse
    {
        try {
            return response()->json($work());
        } catch (HttpExceptionInterface|ModelNotFoundException|ValidationException|QueryException $e) {
            throw $e;
        } catch (BooksException|BusinessRuleException|\RuntimeException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }
    }

    public static function abilities(mixed $user): array
    {
        return [
            'post' => $user->hasPermission('accounts.post'),
            'manage' => $user->hasPermission('accounts.manage'),
            'stock' => $user->hasPermission('manage_stock'),
        ];
    }

    public function boot(Request $request): JsonResponse
    {
        $books = $this->books($request);
        Notify::chequesDue((int) $request->user()->organization_id);

        return response()->json([
            'accounts' => $books->accounts(),
            'settings' => $books->settings(),
            'cost_centres' => (new Extras($books))->costCentres(),
            'can' => self::abilities($request->user()),
            'today' => Books::now()->toDateString(),
        ]);
    }

    public function dashboard(Request $request): JsonResponse
    {
        return $this->guard(fn () => (new Reports($this->books($request)))->dashboard());
    }

    // -------------------------------------------------------------- vouchers

    public function vouchers(Request $request): JsonResponse
    {
        return response()->json($this->books($request)->vouchers(
            $request->only(['type', 'status', 'from', 'to', 'q']), (int) $request->query('page', 1),
        ));
    }

    public function voucher(Request $request, int $id): JsonResponse
    {
        $voucher = $this->books($request)->voucher($id);
        abort_if($voucher === null, 404);

        return response()->json($voucher);
    }

    public function storeVoucher(Request $request): JsonResponse
    {
        $types = Books::MANUAL_TYPES;
        if ($request->user()->hasPermission('accounts.manage')) {
            $types[] = 'opening';
        }
        $data = $request->validate([
            'type' => ['required', Rule::in($types)],
            'date' => 'required|date',
            'narration' => 'nullable|string|max:1000',
            'reference' => 'nullable|string|max:120',
            'payee' => 'nullable|string|max:160',
            'lines' => 'required|array|min:2|max:200',
            'lines.*.account_id' => 'required|integer',
            'lines.*.debit' => 'nullable|numeric|min:0|max:9999999999999',
            'lines.*.credit' => 'nullable|numeric|min:0|max:9999999999999',
            'lines.*.party_type' => ['nullable', Rule::in(['customer', 'supplier', 'employee'])],
            'lines.*.party_id' => 'nullable|integer',
            'lines.*.memo' => 'nullable|string|max:255',
            'lines.*.cost_centre_id' => 'nullable|integer',
            'currency' => 'nullable|string|size:3',
            'rate' => 'nullable|numeric|gt:0|max:1000000',
        ]);

        return $this->guard(function () use ($request, $data) {
            $books = $this->books($request);
            $this->checkManualLines($books, $data['type'], $data['lines']);
            $data = $this->inBaseCurrency($books, $data);
            $id = $books->post($data, (int) $request->user()->id);

            return ['ok' => true, 'voucher' => $books->voucher($id)];
        });
    }

    /**
     * A voucher entered in another currency is kept in the organization's
     * own: each line is multiplied by the rate, the foreign amount is kept
     * beside it, and the cents lost to rounding go to exchange gain or loss.
     */
    private function inBaseCurrency(Books $books, array $data): array
    {
        $currency = strtoupper(trim((string) ($data['currency'] ?? '')));
        $base = strtoupper((string) (DB::table('organizations')->where('id', $books->org)->value('currency') ?: ''));
        $data['currency'] = null;
        $rate = (float) ($data['rate'] ?? 0);
        $data['rate'] = null;
        if ($currency === '' || $currency === $base) {
            return $data;
        }
        if ($rate <= 0) {
            throw new BooksException("Enter the exchange rate for {$currency}.");
        }

        $debit = 0.0;
        $credit = 0.0;
        foreach ($data['lines'] as $index => $line) {
            $d = Books::money($line['debit'] ?? 0);
            $c = Books::money($line['credit'] ?? 0);
            $data['lines'][$index]['fc_debit'] = $d;
            $data['lines'][$index]['fc_credit'] = $c;
            $data['lines'][$index]['debit'] = Books::money($d * $rate);
            $data['lines'][$index]['credit'] = Books::money($c * $rate);
            if ($d * $rate > 9999999999999 || $c * $rate > 9999999999999) {
                throw new BooksException('That amount is too large at this exchange rate.');
            }
            $debit += $data['lines'][$index]['debit'];
            $credit += $data['lines'][$index]['credit'];
        }
        $gap = Books::money($debit - $credit);
        if (abs($gap) >= 0.01 && abs($gap) <= 0.01 * count($data['lines'])) {
            $data['lines'][] = [
                'account_id' => $books->accountId('exchange'),
                'debit' => $gap < 0 ? -$gap : 0, 'credit' => $gap > 0 ? $gap : 0,
                'memo' => 'Rounding on currency conversion',
            ];
        }
        $data['currency'] = $currency;
        $data['rate'] = $rate;

        return $data;
    }

    /** Rules that only apply to vouchers typed in by a person. */
    private function checkManualLines(Books $books, string $type, array $lines): void
    {
        $accounts = DB::table('acc_accounts')->where('organization_id', $books->org)
            ->whereIn('id', array_map(fn ($l) => (int) $l['account_id'], $lines))->get()->keyBy('id');
        $need = [
            'cash_payment' => ['cash', 'credit'], 'cash_receipt' => ['cash', 'debit'],
            'bank_payment' => ['bank', 'credit'], 'bank_receipt' => ['bank', 'debit'],
        ][$type] ?? null;
        $found = $need === null;
        $expense = false;

        foreach ($lines as $line) {
            $account = $accounts[(int) $line['account_id']] ?? null;
            if (! $account) {
                throw new BooksException('A line uses an account that does not exist.');
            }
            if (! $account->is_active) {
                throw new BooksException("Account {$account->code} {$account->name} is inactive.");
            }
            if (! empty($line['party_id'])) {
                if (empty($line['party_type']) || ! $books->partyExists((string) $line['party_type'], (int) $line['party_id'])) {
                    throw new BooksException('A line names a customer, supplier or employee that does not exist.');
                }
            }
            if ($need !== null && $account->kind === $need[0] && (float) ($line[$need[1]] ?? 0) > 0) {
                $found = true;
            }
            if ($account->type === 'expense' && (float) ($line['debit'] ?? 0) > 0) {
                $expense = true;
            }
        }
        if (! $found) {
            throw new BooksException($need[0] === 'cash'
                ? 'A cash voucher must move money in or out of a cash account.'
                : 'A bank voucher must move money in or out of a bank account.');
        }
        if ($type === 'expense' && ! $expense) {
            throw new BooksException('An expense voucher needs at least one expense account.');
        }
    }

    public function voidVoucher(Request $request, int $id): JsonResponse
    {
        $data = $request->validate(['reason' => 'required|string|max:255']);

        return $this->guard(function () use ($request, $id, $data) {
            $books = $this->books($request);
            $books->void($id, (int) $request->user()->id, $data['reason']);

            return ['ok' => true, 'voucher' => $books->voucher($id)];
        });
    }

    // ----------------------------------------------------------------- chart

    public function saveAccount(Request $request, ?int $id = null): JsonResponse
    {
        $data = $request->validate([
            'code' => 'required|string|max:20',
            'name' => 'required|string|max:120',
            'type' => ['required', Rule::in(Books::ACCOUNT_TYPES)],
            'kind' => ['nullable', Rule::in(Books::USER_KINDS)],
            'bank_name' => 'nullable|string|max:120',
            'account_number' => 'nullable|string|max:60',
            'branch' => 'nullable|string|max:120',
            'notes' => 'nullable|string|max:255',
            'is_active' => 'nullable|boolean',
        ]);

        return $this->guard(function () use ($request, $data, $id) {
            $books = $this->books($request);
            $books->saveAccount($data, $id);

            return ['ok' => true, 'accounts' => $books->accounts()];
        });
    }

    public function deleteAccount(Request $request, int $id): JsonResponse
    {
        return $this->guard(function () use ($request, $id) {
            $books = $this->books($request);
            $books->deleteAccount($id);

            return ['ok' => true, 'accounts' => $books->accounts()];
        });
    }

    public function parties(Request $request): JsonResponse
    {
        $data = $request->validate([
            'type' => ['required', Rule::in(['customer', 'supplier', 'employee'])],
            'q' => 'nullable|string|max:100',
        ]);

        return response()->json($this->books($request)->searchParties($data['type'], (string) ($data['q'] ?? '')));
    }

    // --------------------------------------------------------------- reports

    public function report(Request $request, string $name): JsonResponse
    {
        $data = $request->validate([
            'from' => 'nullable|date', 'to' => 'nullable|date',
            'account_id' => 'nullable|integer',
            'party_type' => ['nullable', Rule::in(['customer', 'supplier', 'employee'])],
            'party_id' => 'nullable|integer',
        ]);
        $books = $this->books($request);
        $to = Books::day($data['to'] ?? null);
        $from = ! empty($data['from']) ? Books::day($data['from']) : null;
        $start = $from ?? Carbon::parse($to)->startOfMonth()->toDateString();

        return $this->guard(function () use ($books, $request, $name, $data, $from, $to, $start) {
            $reports = new Reports($books);

            return match ($name) {
                'trial-balance' => $reports->trialBalance($from, $to),
                'profit-loss' => $reports->profitLoss($start, $to),
                'balance-sheet' => $reports->balanceSheet($to),
                'ledger' => $reports->ledger((int) ($data['account_id'] ?? 0), $from, $to,
                    $data['party_type'] ?? null, isset($data['party_id']) ? (int) $data['party_id'] : null),
                'party-ledger' => $reports->partyLedger((string) ($data['party_type'] ?? ''), (int) ($data['party_id'] ?? 0), $from, $to),
                'receivables' => $reports->partyBalances('receivable', $to),
                'payables' => $reports->partyBalances('payable', $to),
                'cash-bank' => $reports->cashBank($start, $to),
                'income' => $reports->byAccount('income', $start, $to),
                'expenses' => $reports->byAccount('expense', $start, $to),
                'sales' => $reports->trade('sales', $start, $to),
                'purchases' => $reports->trade('purchases', $start, $to),
                'tax' => $reports->tax($start, $to),
                'day-book' => $reports->dayBook($start, $to),
                'budget' => (new Extras($books))->budgetReport($start, $to),
                'cost-centres' => (new Extras($books))->costCentreReport($start, $to),
                default => abort(404),
            };
        });
    }

    // ----------------------------------------------------------------- admin

    public function sync(Request $request): JsonResponse
    {
        @set_time_limit(0);

        return $this->guard(fn () => ['ok' => true, 'read' => (new AutoPost($this->books($request)))->sync()]);
    }

    /** Bring the Inventory account to what the stock is worth. */
    public function openingStock(Request $request): JsonResponse
    {
        return $this->guard(function () use ($request) {
            $books = $this->books($request);
            $value = (new AutoPost($books))->stockValue();
            $inventory = $books->accountId('inventory');
            $totals = $books->totals(null, null);
            $ledger = isset($totals[$inventory]) ? $totals[$inventory]['debit'] - $totals[$inventory]['credit'] : 0.0;
            $difference = Books::money($value - $ledger);
            if (abs($difference) < 0.01) {
                return ['ok' => true, 'posted' => false, 'stock_value' => $value, 'difference' => 0.0];
            }
            $opening = $books->accountId('opening');
            $books->post([
                'type' => 'opening', 'date' => Books::now()->toDateString(),
                'narration' => 'Inventory matched to the value of stock on hand',
                'lines' => $difference > 0
                    ? [Books::line($inventory, $difference, 0), Books::line($opening, 0, $difference)]
                    : [Books::line($opening, -$difference, 0), Books::line($inventory, 0, -$difference)],
            ], (int) $request->user()->id);

            return ['ok' => true, 'posted' => true, 'stock_value' => $value, 'difference' => $difference];
        });
    }

    public function saveSettings(Request $request): JsonResponse
    {
        $data = $request->validate([
            'lock_date' => 'nullable|date',
            'fiscal_start_month' => 'nullable|integer|min:1|max:12',
            'auto' => 'nullable|array',
            'auto.*' => 'boolean',
            'bank_account_id' => 'nullable|integer',
            'cash_account_id' => 'nullable|integer',
        ]);

        return $this->guard(fn () => ['ok' => true, 'settings' => $this->books($request)->saveSettings($data)]);
    }

    // ---------------------------------------------------------------- assets

    public function assets(Request $request): JsonResponse
    {
        return response()->json((new Registers($this->books($request)))->assets());
    }

    public function storeAsset(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => 'required|string|max:160',
            'code' => 'nullable|string|max:40',
            'account_id' => 'required|integer',
            'paid_from_account_id' => 'required|integer',
            'supplier_id' => 'nullable|integer',
            'purchased_on' => 'required|date',
            'cost' => 'required|numeric|min:0.01|max:9999999999999',
            'salvage' => 'nullable|numeric|min:0|max:9999999999999',
            'life_months' => 'required|integer|min:1|max:1200',
            'notes' => 'nullable|string|max:255',
        ]);

        return $this->guard(function () use ($request, $data) {
            $registers = new Registers($this->books($request));
            $registers->createAsset($data, (int) $request->user()->id);

            return ['ok' => true, 'assets' => $registers->assets()];
        });
    }

    public function depreciate(Request $request): JsonResponse
    {
        $data = $request->validate(['through' => 'required|date']);

        return $this->guard(function () use ($request, $data) {
            $registers = new Registers($this->books($request));

            return ['ok' => true] + $registers->depreciate($data['through'], (int) $request->user()->id) + ['assets_list' => $registers->assets()];
        });
    }

    public function disposeAsset(Request $request, int $id): JsonResponse
    {
        $data = $request->validate([
            'date' => 'required|date',
            'amount' => 'nullable|numeric|min:0|max:9999999999999',
            'account_id' => 'nullable|integer',
        ]);

        return $this->guard(function () use ($request, $data, $id) {
            $registers = new Registers($this->books($request));
            $registers->disposeAsset($id, $data, (int) $request->user()->id);

            return ['ok' => true, 'assets' => $registers->assets()];
        });
    }

    // ------------------------------------------------------------- employees

    public function employees(Request $request): JsonResponse
    {
        return response()->json((new Registers($this->books($request)))->employees());
    }

    public function saveEmployee(Request $request, ?int $id = null): JsonResponse
    {
        $data = $request->validate([
            'name' => 'required|string|max:160',
            'code' => 'nullable|string|max:40',
            'designation' => 'nullable|string|max:120',
            'phone' => 'nullable|string|max:40',
            'national_id' => 'nullable|string|max:40',
            'joined_on' => 'nullable|date',
            'salary' => 'nullable|numeric|min:0|max:9999999999999',
            'allowance' => 'nullable|numeric|min:0|max:9999999999999',
            'tax' => 'nullable|numeric|min:0|max:9999999999999',
            'is_active' => 'nullable|boolean',
            'notes' => 'nullable|string|max:255',
        ]);

        return $this->guard(function () use ($request, $data, $id) {
            $registers = new Registers($this->books($request));
            $registers->saveEmployee($data, $id);

            return ['ok' => true, 'employees' => $registers->employees()];
        });
    }

    public function paySalary(Request $request): JsonResponse
    {
        $data = $request->validate([
            'employee_id' => 'required|integer',
            'month' => ['required', 'regex:/^\d{4}-\d{2}$/'],
            'date' => 'required|date',
            'amount' => 'required|numeric|min:0.01|max:9999999999999',
            'deduct_advance' => 'nullable|numeric|min:0|max:9999999999999',
            'account_id' => 'required|integer',
        ]);

        return $this->guard(function () use ($request, $data) {
            $books = $this->books($request);
            $registers = new Registers($books);
            $id = $registers->paySalary($data, (int) $request->user()->id);

            return ['ok' => true, 'voucher' => $books->voucher($id), 'employees' => $registers->employees()];
        });
    }

    // ------------------------------------------------------ purchase returns

    public function purchaseReturns(Request $request): JsonResponse
    {
        return response()->json((new Registers($this->books($request)))->purchaseReturns());
    }

    public function products(Request $request): JsonResponse
    {
        $data = $request->validate(['q' => 'required|string|min:1|max:100']);

        return response()->json((new Registers($this->books($request)))->searchProducts($data['q']));
    }

    public function storePurchaseReturn(Request $request, ApprovalService $approvals, WarehouseAccessService $access): JsonResponse
    {
        $data = $request->validate([
            'supplier_id' => 'required|integer',
            'date' => 'required|date',
            'notes' => 'nullable|string|max:255',
            'items' => 'required|array|min:1|max:200',
            'items.*.product_id' => 'required|integer',
            'items.*.variant_id' => 'nullable|integer',
            'items.*.location_id' => 'nullable|integer',
            'items.*.quantity' => 'required|integer|min:1|max:1000000',
            'items.*.unit_cost' => 'required|numeric|min:0|max:9999999999',
        ]);

        return $this->guard(function () use ($request, $data, $approvals, $access) {
            $registers = new Registers($this->books($request));
            $registers->createPurchaseReturn($request->user(), $data, $approvals, $access);

            return ['ok' => true, 'returns' => $registers->purchaseReturns()];
        });
    }

    public function voidPurchaseReturn(Request $request, int $id, ApprovalService $approvals): JsonResponse
    {
        return $this->guard(function () use ($request, $id, $approvals) {
            $registers = new Registers($this->books($request));
            $registers->voidPurchaseReturn($request->user(), $id, $approvals);

            return ['ok' => true, 'returns' => $registers->purchaseReturns()];
        });
    }
}
