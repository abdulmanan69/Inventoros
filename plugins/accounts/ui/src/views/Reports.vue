<script setup>
/** Every report, one picker. Results can be printed or exported as CSV. */
import { computed, onMounted, reactive, ref, watch } from 'vue';
import PrintBrand from './PrintBrand.vue';
import { accountLabel, downloadTable, figure, get, money, monthStart, store, typeLabel } from '../store.js';
import PartyPicker from './PartyPicker.vue';

// needs: range = from and to, asof = one date, account / party = a picker.
const REPORTS = [
    { group: 'Statements', name: 'profit-loss', label: 'Profit and loss', needs: ['range'] },
    { group: 'Statements', name: 'balance-sheet', label: 'Balance sheet', needs: ['asof'] },
    { group: 'Statements', name: 'trial-balance', label: 'Trial balance', needs: ['range'] },
    { group: 'Cash and bank', name: 'cash-bank', label: 'Daily cash and bank summary', needs: ['range'] },
    { group: 'Cash and bank', name: 'cash-book', label: 'Cash book', needs: ['range', 'account'], kinds: ['cash'], endpoint: 'ledger' },
    { group: 'Cash and bank', name: 'bank-book', label: 'Bank book', needs: ['range', 'account'], kinds: ['bank'], endpoint: 'ledger' },
    { group: 'Ledgers', name: 'ledger', label: 'Account ledger', needs: ['range', 'account'] },
    { group: 'Ledgers', name: 'party-ledger', label: 'Party ledger (customer, supplier, employee)', needs: ['range', 'party'] },
    { group: 'Ledgers', name: 'day-book', label: 'Day book', needs: ['range'] },
    { group: 'Parties', name: 'receivables', label: 'Receivables (who owes you)', needs: ['asof'] },
    { group: 'Parties', name: 'payables', label: 'Payables (who you owe)', needs: ['asof'] },
    { group: 'Trading', name: 'sales', label: 'Sales report', needs: ['range'] },
    { group: 'Trading', name: 'purchases', label: 'Purchase report', needs: ['range'] },
    { group: 'Trading', name: 'income', label: 'Income report', needs: ['range'] },
    { group: 'Trading', name: 'expenses', label: 'Expense report', needs: ['range'] },
    { group: 'Trading', name: 'tax', label: 'Sales tax summary', needs: ['range'] },
    { group: 'Planning', name: 'budget', label: 'Budget against actual', needs: ['range'] },
    { group: 'Planning', name: 'cost-centres', label: 'Cost centre report', needs: ['range'] },
];
const GROUPS = [...new Set(REPORTS.map((report) => report.group))];

const params = reactive({ name: 'profit-loss', from: monthStart(), to: store.today, account_id: null, party: null });
const data = ref(null);
const shown = ref('');
const error = ref('');
const loading = ref(false);
const results = ref(null);

const report = computed(() => REPORTS.find((entry) => entry.name === params.name));
const needs = (what) => report.value.needs.includes(what);
const accountOptions = computed(() => store.accounts.filter((account) => !report.value.kinds || report.value.kinds.includes(account.kind)));

function pickDefaults() {
    if (needs('account') && !accountOptions.value.some((account) => account.id === params.account_id)) {
        params.account_id = accountOptions.value[0]?.id ?? null;
    }
}

async function run() {
    error.value = '';
    pickDefaults();
    if (needs('account') && !params.account_id) {
        error.value = 'Choose an account.';
        return;
    }
    if (needs('party') && !params.party) {
        error.value = 'Choose a customer, supplier or employee.';
        return;
    }
    loading.value = true;
    const result = await get(`report/${report.value.endpoint || params.name}`, {
        from: needs('range') ? params.from : null,
        to: params.to,
        account_id: needs('account') ? params.account_id : null,
        party_type: needs('party') ? params.party.type : null,
        party_id: needs('party') ? params.party.id : null,
    });
    loading.value = false;
    if (!result.ok) {
        error.value = result.error;
        return;
    }
    data.value = result.data;
    shown.value = params.name;
}

function open(request) {
    params.name = request.name;
    Object.assign(params, request.params || {});
    run();
}

function ledgerOf(accountId) {
    if (accountId) {
        open({ name: 'ledger', params: { account_id: accountId } });
    }
}

function partyLedger(row) {
    if (row.id) {
        open({ name: 'party-ledger', params: { party: { type: row.type, id: row.id, name: row.name }, from: '' } });
    }
}

const title = computed(() => REPORTS.find((entry) => entry.name === shown.value)?.label || '');
const subtitle = computed(() => {
    if (!data.value) {
        return '';
    }
    if (data.value.as_of) {
        return `As of ${data.value.as_of}`;
    }
    return data.value.from ? `${data.value.from} to ${data.value.to}` : `Up to ${data.value.to}`;
});
const isLedger = computed(() => ['ledger', 'cash-book', 'bank-book', 'party-ledger'].includes(shown.value));
const print = () => window.print();

onMounted(() => {
    if (store.openReport) {
        open(store.openReport);
        store.openReport = null;
    } else {
        run();
    }
});
watch(() => store.openReport, (request) => {
    if (request) {
        open(request);
        store.openReport = null;
    }
});
</script>

<template>
    <div>
        <form class="acc-card acc-noprint" @submit.prevent="run">
            <div class="acc-row">
                <label class="acc-field" style="flex: 1; min-width: 220px;">
                    <span>Report</span>
                    <select v-model="params.name" class="acc-select" @change="pickDefaults">
                        <optgroup v-for="group in GROUPS" :key="group" :label="group">
                            <option v-for="entry in REPORTS.filter((r) => r.group === group)" :key="entry.name" :value="entry.name">
                                {{ entry.label }}
                            </option>
                        </optgroup>
                    </select>
                </label>
                <label v-if="needs('account')" class="acc-field" style="flex: 1; min-width: 200px;">
                    <span>Account</span>
                    <select v-model="params.account_id" class="acc-select">
                        <option v-for="entry in accountOptions" :key="entry.id" :value="entry.id">{{ accountLabel(entry) }}</option>
                    </select>
                </label>
                <div v-if="needs('party')" class="acc-field" style="flex: 1; min-width: 280px;">
                    <span>Party</span>
                    <PartyPicker v-model="params.party" />
                </div>
                <label v-if="needs('range')" class="acc-field" style="width: 150px;">
                    <span>From</span>
                    <input v-model="params.from" type="date" class="acc-input">
                </label>
                <label class="acc-field" style="width: 150px;">
                    <span>{{ needs('asof') ? 'As of' : 'To' }}</span>
                    <input v-model="params.to" type="date" class="acc-input" required>
                </label>
                <button type="submit" class="acc-btn acc-btn-primary" :disabled="loading">
                    {{ loading ? 'Working...' : 'Show' }}
                </button>
            </div>
            <p v-if="error" class="acc-message acc-message-bad">{{ error }}</p>
        </form>

        <section v-if="data" ref="results" class="acc-card acc-print">
            <PrintBrand />
            <div class="acc-head">
                <div>
                    <h2>{{ title }}</h2>
                    <div class="acc-muted acc-small">
                        {{ store.organization }}
                        <template v-if="data.account"> · {{ data.account.code }} {{ data.account.name }}</template>
                        <template v-if="data.party"> · {{ data.party.name }}</template>
                        · {{ subtitle }}
                    </div>
                </div>
                <div class="acc-row acc-noprint">
                    <button type="button" class="acc-btn acc-btn-small" @click="print">Print</button>
                    <button type="button" class="acc-btn acc-btn-small" @click="downloadTable(results, shown)">Export CSV</button>
                </div>
            </div>

            <!-- Profit and loss -->
            <div v-if="shown === 'profit-loss'" class="acc-table-wrap">
                <table class="acc-table">
                    <tbody>
                        <tr class="acc-group"><td colspan="2">Income</td></tr>
                        <tr v-for="row in data.income" :key="row.id">
                            <td><button type="button" class="acc-link" @click="ledgerOf(row.id)">{{ row.code }} {{ row.name }}</button></td>
                            <td class="acc-num">{{ figure(row.amount) }}</td>
                        </tr>
                        <tr class="acc-total"><td>Total income</td><td class="acc-num">{{ figure(data.total_income) || '0.00' }}</td></tr>
                        <tr class="acc-group"><td colspan="2">Cost of goods sold</td></tr>
                        <tr v-for="row in data.cost" :key="row.id">
                            <td><button type="button" class="acc-link" @click="ledgerOf(row.id)">{{ row.code }} {{ row.name }}</button></td>
                            <td class="acc-num">{{ figure(row.amount) }}</td>
                        </tr>
                        <tr class="acc-total"><td>Gross profit</td><td class="acc-num" :class="{ 'acc-neg': data.gross_profit < 0 }">{{ figure(data.gross_profit) || '0.00' }}</td></tr>
                        <tr class="acc-group"><td colspan="2">Expenses</td></tr>
                        <tr v-for="row in data.expenses" :key="row.id">
                            <td><button type="button" class="acc-link" @click="ledgerOf(row.id)">{{ row.code }} {{ row.name }}</button></td>
                            <td class="acc-num">{{ figure(row.amount) }}</td>
                        </tr>
                        <tr class="acc-total"><td>Total expenses</td><td class="acc-num">{{ figure(data.total_expenses) || '0.00' }}</td></tr>
                        <tr class="acc-total">
                            <td>{{ data.net_profit < 0 ? 'Net loss' : 'Net profit' }}</td>
                            <td class="acc-num" :class="data.net_profit < 0 ? 'acc-neg' : 'acc-pos'">{{ figure(Math.abs(data.net_profit)) || '0.00' }}</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <!-- Balance sheet -->
            <div v-else-if="shown === 'balance-sheet'" class="acc-table-wrap">
                <table class="acc-table">
                    <tbody>
                        <template v-for="[label, rows, total] in [['Assets', data.assets, data.total_assets], ['Liabilities', data.liabilities, data.total_liabilities], ['Owner equity', data.equity, data.total_equity]]" :key="label">
                            <tr class="acc-group"><td colspan="2">{{ label }}</td></tr>
                            <tr v-for="row in rows" :key="row.name">
                                <td>
                                    <button v-if="row.id" type="button" class="acc-link" @click="ledgerOf(row.id)">{{ row.code }} {{ row.name }}</button>
                                    <template v-else>{{ row.name }}</template>
                                </td>
                                <td class="acc-num" :class="{ 'acc-neg': row.amount < 0 }">{{ figure(row.amount) }}</td>
                            </tr>
                            <tr class="acc-total"><td>Total {{ label.toLowerCase() }}</td><td class="acc-num">{{ figure(total) || '0.00' }}</td></tr>
                        </template>
                        <tr class="acc-total">
                            <td>Liabilities plus equity</td>
                            <td class="acc-num">{{ figure(data.total_liabilities + data.total_equity) || '0.00' }}</td>
                        </tr>
                    </tbody>
                </table>
                <p v-if="!data.balanced" class="acc-message acc-message-bad">The two sides do not match. Check for a voucher posted outside Accounts.</p>
            </div>

            <!-- Trial balance -->
            <div v-else-if="shown === 'trial-balance'" class="acc-table-wrap">
                <table class="acc-table">
                    <thead>
                        <tr>
                            <th>Code</th><th>Account</th>
                            <th class="acc-num">Opening</th><th class="acc-num">Debit</th><th class="acc-num">Credit</th>
                            <th class="acc-num">Closing debit</th><th class="acc-num">Closing credit</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="row in data.rows" :key="row.id">
                            <td>{{ row.code }}</td>
                            <td><button type="button" class="acc-link" @click="ledgerOf(row.id)">{{ row.name }}</button></td>
                            <td class="acc-num">{{ figure(row.opening) }}</td>
                            <td class="acc-num">{{ figure(row.debit) }}</td>
                            <td class="acc-num">{{ figure(row.credit) }}</td>
                            <td class="acc-num">{{ figure(row.closing_debit) }}</td>
                            <td class="acc-num">{{ figure(row.closing_credit) }}</td>
                        </tr>
                        <tr v-if="!data.rows.length"><td colspan="7" class="acc-muted">Nothing posted in this period.</td></tr>
                    </tbody>
                    <tfoot>
                        <tr>
                            <td colspan="2">Total</td>
                            <td class="acc-num">{{ figure(data.totals.opening) }}</td>
                            <td class="acc-num">{{ figure(data.totals.debit) }}</td>
                            <td class="acc-num">{{ figure(data.totals.credit) }}</td>
                            <td class="acc-num">{{ figure(data.totals.closing_debit) }}</td>
                            <td class="acc-num">{{ figure(data.totals.closing_credit) }}</td>
                        </tr>
                    </tfoot>
                </table>
            </div>

            <!-- Ledgers, cash book, bank book -->
            <div v-else-if="isLedger" class="acc-table-wrap">
                <table class="acc-table">
                    <thead>
                        <tr>
                            <th>Date</th><th>Voucher</th><th>Type</th>
                            <th>{{ shown === 'party-ledger' ? 'Account' : 'Party' }}</th><th>Details</th>
                            <th class="acc-num">{{ shown === 'cash-book' || shown === 'bank-book' ? 'Received' : 'Debit' }}</th>
                            <th class="acc-num">{{ shown === 'cash-book' || shown === 'bank-book' ? 'Paid' : 'Credit' }}</th>
                            <th class="acc-num">Balance</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr class="acc-group">
                            <td colspan="7">Opening balance</td>
                            <td class="acc-num">{{ figure(data.opening) || '0.00' }}</td>
                        </tr>
                        <tr v-for="(row, index) in data.rows" :key="index">
                            <td style="white-space: nowrap;">{{ row.date }}</td>
                            <td><button type="button" class="acc-link" @click="store.openVoucher = row.voucher_id">{{ row.number }}</button></td>
                            <td>{{ typeLabel(row.type) }}</td>
                            <td>{{ shown === 'party-ledger' ? row.account : row.party }}</td>
                            <td>{{ row.text }}</td>
                            <td class="acc-num">{{ figure(row.debit) }}</td>
                            <td class="acc-num">{{ figure(row.credit) }}</td>
                            <td class="acc-num" :class="{ 'acc-neg': row.balance < 0 }">{{ figure(row.balance) || '0.00' }}</td>
                        </tr>
                    </tbody>
                    <tfoot>
                        <tr>
                            <td colspan="5">Closing balance</td>
                            <td class="acc-num">{{ figure(data.debit) }}</td>
                            <td class="acc-num">{{ figure(data.credit) }}</td>
                            <td class="acc-num" :class="{ 'acc-neg': data.closing < 0 }">{{ figure(data.closing) || '0.00' }}</td>
                        </tr>
                    </tfoot>
                </table>
                <p class="acc-small acc-muted" style="margin: 8px 0 0;">
                    A positive balance is a debit balance (money you hold or are owed); a negative one is a credit balance (money you owe).
                </p>
            </div>

            <!-- Receivables and payables -->
            <div v-else-if="shown === 'receivables' || shown === 'payables'" class="acc-table-wrap">
                <table class="acc-table">
                    <thead>
                        <tr>
                            <th>{{ shown === 'receivables' ? 'Customer' : 'Supplier' }}</th>
                            <th class="acc-num">0-30 days</th><th class="acc-num">31-60</th><th class="acc-num">61-90</th><th class="acc-num">Over 90</th>
                            <th class="acc-num">Balance</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="(row, index) in data.rows" :key="index">
                            <td>
                                <button v-if="row.id" type="button" class="acc-link" @click="partyLedger(row)">{{ row.name }}</button>
                                <template v-else>{{ row.name }}</template>
                            </td>
                            <td class="acc-num">{{ figure(row.b0) }}</td>
                            <td class="acc-num">{{ figure(row.b30) }}</td>
                            <td class="acc-num">{{ figure(row.b60) }}</td>
                            <td class="acc-num">{{ figure(row.b90) }}</td>
                            <td class="acc-num" :class="{ 'acc-neg': row.balance < 0 }">{{ figure(row.balance) }}</td>
                        </tr>
                        <tr v-if="!data.rows.length"><td colspan="6" class="acc-muted">Nothing outstanding.</td></tr>
                    </tbody>
                    <tfoot>
                        <tr>
                            <td>Total</td>
                            <td class="acc-num">{{ figure(data.totals.b0) }}</td>
                            <td class="acc-num">{{ figure(data.totals.b30) }}</td>
                            <td class="acc-num">{{ figure(data.totals.b60) }}</td>
                            <td class="acc-num">{{ figure(data.totals.b90) }}</td>
                            <td class="acc-num">{{ figure(data.totals.balance) || '0.00' }}</td>
                        </tr>
                    </tfoot>
                </table>
                <p class="acc-small acc-muted" style="margin: 8px 0 0;">
                    A negative balance is an advance: {{ shown === 'receivables' ? 'the customer paid more than billed' : 'you paid more than billed' }}.
                </p>
            </div>

            <!-- Daily cash and bank -->
            <template v-else-if="shown === 'cash-bank'">
                <div class="acc-table-wrap">
                    <table class="acc-table">
                        <thead>
                            <tr><th>Account</th><th class="acc-num">Opening</th><th class="acc-num">Received</th><th class="acc-num">Paid</th><th class="acc-num">Closing</th></tr>
                        </thead>
                        <tbody>
                            <tr v-for="row in data.accounts" :key="row.id">
                                <td><button type="button" class="acc-link" @click="ledgerOf(row.id)">{{ row.code }} {{ row.name }}</button></td>
                                <td class="acc-num">{{ figure(row.opening) || '0.00' }}</td>
                                <td class="acc-num">{{ figure(row.received) }}</td>
                                <td class="acc-num">{{ figure(row.paid) }}</td>
                                <td class="acc-num" :class="{ 'acc-neg': row.closing < 0 }">{{ figure(row.closing) || '0.00' }}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <h3>Day by day (all cash and bank accounts)</h3>
                <div class="acc-table-wrap">
                    <table class="acc-table">
                        <thead>
                            <tr><th>Date</th><th class="acc-num">Opening</th><th class="acc-num">Received</th><th class="acc-num">Paid</th><th class="acc-num">Closing</th></tr>
                        </thead>
                        <tbody>
                            <tr v-for="row in data.days" :key="row.date">
                                <td>{{ row.date }}</td>
                                <td class="acc-num">{{ figure(row.opening) || '0.00' }}</td>
                                <td class="acc-num">{{ figure(row.received) }}</td>
                                <td class="acc-num">{{ figure(row.paid) }}</td>
                                <td class="acc-num" :class="{ 'acc-neg': row.closing < 0 }">{{ figure(row.closing) || '0.00' }}</td>
                            </tr>
                            <tr v-if="!data.days.length"><td colspan="5" class="acc-muted">No cash or bank movement in this period.</td></tr>
                        </tbody>
                    </table>
                </div>
            </template>

            <!-- Income and expenses -->
            <template v-else-if="shown === 'income' || shown === 'expenses'">
                <div class="acc-table-wrap">
                    <table class="acc-table">
                        <thead><tr><th>Account</th><th class="acc-num">Amount</th><th class="acc-num">Share</th></tr></thead>
                        <tbody>
                            <tr v-for="row in data.rows" :key="row.id">
                                <td><button type="button" class="acc-link" @click="ledgerOf(row.id)">{{ row.code }} {{ row.name }}</button></td>
                                <td class="acc-num">{{ figure(row.amount) }}</td>
                                <td class="acc-num">{{ data.total ? `${Math.round((row.amount / data.total) * 100)}%` : '' }}</td>
                            </tr>
                            <tr v-if="!data.rows.length"><td colspan="3" class="acc-muted">Nothing in this period.</td></tr>
                        </tbody>
                        <tfoot><tr><td>Total</td><td class="acc-num">{{ figure(data.total) || '0.00' }}</td><td /></tr></tfoot>
                    </table>
                </div>
                <h3>By month</h3>
                <div class="acc-table-wrap">
                    <table class="acc-table">
                        <thead><tr><th>Month</th><th class="acc-num">Amount</th></tr></thead>
                        <tbody>
                            <tr v-for="row in data.months" :key="row.month"><td>{{ row.month }}</td><td class="acc-num">{{ figure(row.amount) }}</td></tr>
                        </tbody>
                    </table>
                </div>
            </template>

            <!-- Sales and purchases -->
            <template v-else-if="shown === 'sales' || shown === 'purchases'">
                <div class="acc-tiles">
                    <div class="acc-tile"><span>{{ shown === 'sales' ? 'Sales' : 'Purchases' }} ({{ data.count }})</span><strong>{{ money(data.gross) }}</strong></div>
                    <div class="acc-tile"><span>Returns</span><strong>{{ money(data.returns) }}</strong></div>
                    <div class="acc-tile"><span>Net</span><strong>{{ money(data.net) }}</strong></div>
                </div>
                <h3>By {{ shown === 'sales' ? 'customer' : 'supplier' }}</h3>
                <div class="acc-table-wrap">
                    <table class="acc-table">
                        <thead>
                            <tr><th>{{ shown === 'sales' ? 'Customer' : 'Supplier' }}</th><th class="acc-num">Bills</th><th class="acc-num">Amount</th><th class="acc-num">Returns</th><th class="acc-num">Net</th></tr>
                        </thead>
                        <tbody>
                            <tr v-for="(row, index) in data.rows" :key="index">
                                <td>
                                    <button v-if="row.id" type="button" class="acc-link" @click="partyLedger(row)">{{ row.name }}</button>
                                    <template v-else>{{ row.name }}</template>
                                </td>
                                <td class="acc-num">{{ row.count }}</td>
                                <td class="acc-num">{{ figure(row.gross) }}</td>
                                <td class="acc-num">{{ figure(row.returns) }}</td>
                                <td class="acc-num">{{ figure(row.net) }}</td>
                            </tr>
                            <tr v-if="!data.rows.length"><td colspan="5" class="acc-muted">Nothing in this period.</td></tr>
                        </tbody>
                    </table>
                </div>
                <h3>By day</h3>
                <div class="acc-table-wrap">
                    <table class="acc-table">
                        <thead><tr><th>Date</th><th class="acc-num">Amount</th><th class="acc-num">Returns</th><th class="acc-num">Net</th></tr></thead>
                        <tbody>
                            <tr v-for="row in data.days" :key="row.date">
                                <td>{{ row.date }}</td>
                                <td class="acc-num">{{ figure(row.gross) }}</td>
                                <td class="acc-num">{{ figure(row.returns) }}</td>
                                <td class="acc-num">{{ figure(row.net) }}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </template>

            <!-- Tax -->
            <div v-else-if="shown === 'tax'" class="acc-table-wrap">
                <table class="acc-table">
                    <tbody>
                        <tr><td>Tax charged on sales</td><td class="acc-num">{{ figure(data.output) || '0.00' }}</td></tr>
                        <tr><td>Tax paid on purchases</td><td class="acc-num">{{ figure(data.input) || '0.00' }}</td></tr>
                        <tr class="acc-total">
                            <td>{{ data.payable < 0 ? 'Refundable' : 'Payable' }}</td>
                            <td class="acc-num">{{ figure(Math.abs(data.payable)) || '0.00' }}</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <!-- Budget against actual -->
            <div v-else-if="shown === 'budget'" class="acc-table-wrap">
                <table class="acc-table">
                    <thead>
                        <tr><th>Account</th><th class="acc-num">Budget</th><th class="acc-num">Actual</th><th class="acc-num">Better or worse</th><th class="acc-num">Used</th></tr>
                    </thead>
                    <tbody>
                        <template v-for="kind in ['income', 'expense']" :key="kind">
                            <tr class="acc-group"><td colspan="5">{{ kind === 'income' ? 'Income' : 'Costs and expenses' }}</td></tr>
                            <tr v-for="row in data.rows.filter((r) => r.type === kind)" :key="row.id">
                                <td><button type="button" class="acc-link" @click="ledgerOf(row.id)">{{ row.code }} {{ row.name }}</button></td>
                                <td class="acc-num">{{ figure(row.budget) }}</td>
                                <td class="acc-num">{{ figure(row.actual) }}</td>
                                <td class="acc-num" :class="row.variance < 0 ? 'acc-neg' : 'acc-pos'">{{ figure(row.variance) }}</td>
                                <td class="acc-num">{{ row.used === null ? '' : `${row.used}%` }}</td>
                            </tr>
                            <tr class="acc-total">
                                <td>Total {{ kind === 'income' ? 'income' : 'costs and expenses' }}</td>
                                <td class="acc-num">{{ figure(data[`${kind}_budget`]) || '0.00' }}</td>
                                <td class="acc-num">{{ figure(data[`${kind}_actual`]) || '0.00' }}</td>
                                <td /><td />
                            </tr>
                        </template>
                        <tr v-if="!data.rows.length"><td colspan="5" class="acc-muted">No budget and nothing posted in this period.</td></tr>
                    </tbody>
                    <tfoot>
                        <tr>
                            <td>Profit</td>
                            <td class="acc-num">{{ figure(data.profit_budget) || '0.00' }}</td>
                            <td class="acc-num">{{ figure(data.profit_actual) || '0.00' }}</td>
                            <td class="acc-num">{{ figure(data.profit_actual - data.profit_budget) }}</td>
                            <td />
                        </tr>
                    </tfoot>
                </table>
            </div>

            <!-- Cost centres -->
            <div v-else-if="shown === 'cost-centres'" class="acc-table-wrap">
                <table class="acc-table">
                    <thead>
                        <tr><th>Cost centre</th><th class="acc-num">Income</th><th class="acc-num">Costs and expenses</th><th class="acc-num">Net</th></tr>
                    </thead>
                    <tbody>
                        <template v-for="(row, index) in data.rows" :key="index">
                            <tr class="acc-group">
                                <td>{{ row.code }} {{ row.name }}</td>
                                <td class="acc-num">{{ figure(row.income) }}</td>
                                <td class="acc-num">{{ figure(row.expense) }}</td>
                                <td class="acc-num">{{ figure(row.net) }}</td>
                            </tr>
                            <tr v-for="account in row.accounts" :key="`${index}-${account.id}`">
                                <td style="padding-left: 28px;">{{ account.code }} {{ account.name }}</td>
                                <td class="acc-num">{{ account.type === 'income' ? figure(account.amount) : '' }}</td>
                                <td class="acc-num">{{ account.type === 'expense' ? figure(account.amount) : '' }}</td>
                                <td />
                            </tr>
                        </template>
                        <tr v-if="!data.rows.length"><td colspan="4" class="acc-muted">Nothing posted in this period.</td></tr>
                    </tbody>
                    <tfoot>
                        <tr>
                            <td>Total</td>
                            <td class="acc-num">{{ figure(data.total_income) || '0.00' }}</td>
                            <td class="acc-num">{{ figure(data.total_expense) || '0.00' }}</td>
                            <td class="acc-num">{{ figure(data.total_net) || '0.00' }}</td>
                        </tr>
                    </tfoot>
                </table>
            </div>

            <!-- Day book -->
            <div v-else-if="shown === 'day-book'" class="acc-table-wrap">
                <table class="acc-table">
                    <thead>
                        <tr><th>Date</th><th>Voucher</th><th>Account</th><th>Party</th><th>Details</th><th class="acc-num">Debit</th><th class="acc-num">Credit</th></tr>
                    </thead>
                    <tbody>
                        <template v-for="voucher in data.rows" :key="voucher.id">
                            <tr class="acc-group">
                                <td style="white-space: nowrap;">{{ voucher.date }}</td>
                                <td><button type="button" class="acc-link" @click="store.openVoucher = voucher.id">{{ voucher.number }}</button></td>
                                <td colspan="5">{{ typeLabel(voucher.type) }}<template v-if="voucher.narration"> · {{ voucher.narration }}</template></td>
                            </tr>
                            <tr v-for="(line, index) in voucher.lines" :key="`${voucher.id}-${index}`">
                                <td /><td />
                                <td>{{ line.account }}</td>
                                <td>{{ line.party }}</td>
                                <td>{{ line.memo }}</td>
                                <td class="acc-num">{{ figure(line.debit) }}</td>
                                <td class="acc-num">{{ figure(line.credit) }}</td>
                            </tr>
                        </template>
                        <tr v-if="!data.rows.length"><td colspan="7" class="acc-muted">Nothing posted in this period.</td></tr>
                    </tbody>
                    <tfoot><tr><td colspan="5">Total</td><td class="acc-num">{{ figure(data.total) }}</td><td class="acc-num">{{ figure(data.total) }}</td></tr></tfoot>
                </table>
            </div>
            <PrintBrand part="bottom" />
        </section>
    </div>
</template>
