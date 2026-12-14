<?php

declare(strict_types=1);

namespace Plugins\Accounts;

use App\Domains\Platform\Exceptions\BusinessRuleException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

/** JSON endpoints for cost centres, budgets, cheques, reconciliation and payroll. */
final class ExtrasController
{
    private const MONTH = 'regex:/^\d{4}-(0[1-9]|1[0-2])$/';

    private function books(Request $request): Books
    {
        $books = new Books((int) $request->user()->organization_id);
        $books->ensureChart();

        return $books;
    }

    private function extras(Request $request): Extras
    {
        return new Extras($this->books($request));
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

    // ---------------------------------------------------------- cost centres

    public function saveCostCentre(Request $request, ?int $id = null): JsonResponse
    {
        $data = $request->validate([
            'code' => 'required|string|max:20',
            'name' => 'required|string|max:120',
            'is_active' => 'nullable|boolean',
        ]);

        return $this->guard(function () use ($request, $data, $id) {
            $extras = $this->extras($request);
            $extras->saveCostCentre($data, $id);

            return ['ok' => true, 'cost_centres' => $extras->costCentres()];
        });
    }

    public function deleteCostCentre(Request $request, int $id): JsonResponse
    {
        return $this->guard(function () use ($request, $id) {
            $extras = $this->extras($request);
            $extras->deleteCostCentre($id);

            return ['ok' => true, 'cost_centres' => $extras->costCentres()];
        });
    }

    // --------------------------------------------------------------- budgets

    public function budgets(Request $request): JsonResponse
    {
        $data = $request->validate(['year' => 'nullable|integer|min:2000|max:2100']);
        $year = (int) ($data['year'] ?? 0);

        return $this->guard(function () use ($request, $year) {
            $extras = $this->extras($request);

            return $extras->budgets($year ?: (int) Books::now()->year);
        });
    }

    public function saveBudgets(Request $request): JsonResponse
    {
        $data = $request->validate([
            'year' => 'required|integer|min:2000|max:2100',
            'rows' => 'required|array|min:1|max:500',
            'rows.*.account_id' => 'required|integer',
            'rows.*.months' => 'required|array|size:12',
            'rows.*.months.*' => 'nullable|numeric|min:0|max:9999999999999',
        ]);

        return $this->guard(function () use ($request, $data) {
            $extras = $this->extras($request);
            $extras->saveBudgets((int) $data['year'], $data['rows']);

            return ['ok' => true] + $extras->budgets((int) $data['year']);
        });
    }

    // --------------------------------------------------------------- cheques

    public function cheques(Request $request): JsonResponse
    {
        $data = $request->validate([
            'status' => ['nullable', Rule::in(['pending', 'cleared', 'bounced', 'cancelled'])],
            'direction' => ['nullable', Rule::in(['received', 'issued'])],
        ]);

        return $this->guard(fn () => $this->extras($request)->cheques($data));
    }

    public function storeCheque(Request $request): JsonResponse
    {
        $data = $request->validate([
            'direction' => ['required', Rule::in(['received', 'issued'])],
            'cheque_no' => 'required|string|max:60',
            'bank_name' => 'nullable|string|max:120',
            'cheque_date' => 'required|date',
            'date' => 'required|date',
            'amount' => 'required|numeric|min:0.01|max:9999999999999',
            'party_type' => ['nullable', Rule::in(['customer', 'supplier', 'employee'])],
            'party_id' => 'nullable|integer',
            'party_name' => 'nullable|string|max:160',
            'account_id' => 'nullable|integer',
            'bank_account_id' => 'nullable|integer',
            'notes' => 'nullable|string|max:255',
        ]);

        return $this->guard(function () use ($request, $data) {
            $extras = $this->extras($request);
            $extras->createCheque($data, (int) $request->user()->id);

            return ['ok' => true] + $extras->cheques();
        });
    }

    public function clearCheque(Request $request, int $id): JsonResponse
    {
        $data = $request->validate(['date' => 'required|date', 'bank_account_id' => 'nullable|integer']);

        return $this->guard(function () use ($request, $data, $id) {
            $extras = $this->extras($request);
            $extras->clearCheque($id, $data, (int) $request->user()->id);

            return ['ok' => true] + $extras->cheques();
        });
    }

    public function bounceCheque(Request $request, int $id): JsonResponse
    {
        $data = $request->validate(['date' => 'required|date']);

        return $this->guard(function () use ($request, $data, $id) {
            $extras = $this->extras($request);
            $extras->bounceCheque($id, $data, (int) $request->user()->id);
            Notify::chequeBounced((int) $request->user()->organization_id, $id, (int) $request->user()->id);

            return ['ok' => true] + $extras->cheques();
        });
    }

    public function cancelCheque(Request $request, int $id): JsonResponse
    {
        return $this->guard(function () use ($request, $id) {
            $extras = $this->extras($request);
            $extras->cancelCheque($id, (int) $request->user()->id);

            return ['ok' => true] + $extras->cheques();
        });
    }

    // -------------------------------------------------------- reconciliation

    public function reconciliation(Request $request): JsonResponse
    {
        $data = $request->validate([
            'account_id' => 'required|integer',
            'to' => 'nullable|date',
            'from' => 'nullable|date',
            'all' => 'nullable|boolean',
        ]);

        return $this->guard(function () use ($request, $data) {
            $extras = $this->extras($request);

            return $extras->reconciliation(
                (int) $data['account_id'], Books::day($data['to'] ?? null), (bool) ($data['all'] ?? false),
                ! empty($data['from']) ? Books::day($data['from']) : null,
            );
        });
    }

    public function reconcile(Request $request): JsonResponse
    {
        $data = $request->validate([
            'account_id' => 'required|integer',
            'line_ids' => 'required|array|min:1|max:1000',
            'line_ids.*' => 'integer',
            'cleared_on' => 'nullable|date',
        ]);

        return $this->guard(fn () => [
            'ok' => true,
            'changed' => $this->extras($request)->reconcile((int) $data['account_id'], $data['line_ids'], $data['cleared_on'] ?? null),
        ]);
    }

    // --------------------------------------------------------------- payroll

    public function attendance(Request $request): JsonResponse
    {
        $data = $request->validate(['date' => 'nullable|date']);

        return $this->guard(function () use ($request, $data) {
            $extras = $this->extras($request);

            return $extras->attendance(Books::day($data['date'] ?? null));
        });
    }

    public function saveAttendance(Request $request): JsonResponse
    {
        $data = $request->validate([
            'date' => 'required|date',
            'rows' => 'required|array|min:1|max:2000',
            'rows.*.employee_id' => 'required|integer',
            'rows.*.status' => ['nullable', Rule::in(Extras::ATTENDANCE)],
            'rows.*.note' => 'nullable|string|max:120',
        ]);

        return $this->guard(function () use ($request, $data) {
            $extras = $this->extras($request);
            $extras->saveAttendance($data['date'], $data['rows']);

            return ['ok' => true] + $extras->attendance($data['date']);
        });
    }

    public function payroll(Request $request): JsonResponse
    {
        $data = $request->validate(['month' => ['nullable', self::MONTH]]);

        return $this->guard(function () use ($request, $data) {
            $extras = $this->extras($request);

            return $extras->payroll($data['month'] ?? Books::now()->format('Y-m'));
        });
    }

    public function storePayslip(Request $request): JsonResponse
    {
        $amount = 'nullable|numeric|min:0|max:9999999999999';
        $data = $request->validate([
            'employee_id' => 'required|integer',
            'month' => ['required', self::MONTH],
            'date' => 'required|date',
            'account_id' => 'required|integer',
            'basic' => $amount, 'allowances' => $amount, 'overtime' => $amount,
            'absent_deduction' => $amount, 'other_deduction' => $amount, 'tax' => $amount, 'deduct_advance' => $amount,
            'notes' => 'nullable|string|max:255',
        ]);

        return $this->guard(function () use ($request, $data) {
            $extras = $this->extras($request);
            $extras->createPayslip($data, (int) $request->user()->id);

            return ['ok' => true] + $extras->payroll($data['month']);
        });
    }

    public function voidPayslip(Request $request, int $id): JsonResponse
    {
        $data = $request->validate(['month' => ['required', self::MONTH]]);

        return $this->guard(function () use ($request, $data, $id) {
            $extras = $this->extras($request);
            $extras->voidPayslip($id, (int) $request->user()->id);

            return ['ok' => true] + $extras->payroll($data['month']);
        });
    }
}
