<script setup>
/** Employees: register, salary payments and advances. */
import { computed, onMounted, reactive, ref } from 'vue';
import { accountLabel, accountsOf, downloadTable, figure, get, post, store } from '../store.js';

const emit = defineEmits(['report']);

const employees = ref([]);
const error = ref('');
const notice = ref('');
const mode = ref('');
const table = ref(null);

const moneyAccounts = computed(() => accountsOf((a) => ['cash', 'bank'].includes(a.kind)));
const advancesAccount = computed(() => store.accounts.find((a) => a.system_key === 'advances'));

const form = reactive({ id: null, name: '', code: '', designation: '', phone: '', national_id: '', joined_on: '', salary: '', allowance: '', tax: '', is_active: true, notes: '' });
const pay = reactive({ employee_id: null, name: '', month: store.today.slice(0, 7), date: store.today, amount: '', deduct_advance: '', account_id: null, advance: 0 });
const advance = reactive({ employee_id: null, name: '', date: store.today, amount: '', account_id: null });

async function load() {
    const result = await get('employees');
    if (result.ok) {
        employees.value = result.data;
    } else {
        error.value = result.error;
    }
}

function open(name) {
    mode.value = name;
    error.value = '';
    notice.value = '';
}

function edit(employee = null) {
    open('form');
    Object.assign(form, employee
        ? { ...employee, code: employee.code || '', designation: employee.designation || '', phone: employee.phone || '', national_id: employee.national_id || '', joined_on: employee.joined_on || '', notes: employee.notes || '' }
        : { id: null, name: '', code: '', designation: '', phone: '', national_id: '', joined_on: '', salary: '', allowance: '', tax: '', is_active: true, notes: '' });
}

async function save() {
    const result = await post(form.id ? `employees/${form.id}` : 'employees', {
        name: form.name, code: form.code || null, designation: form.designation || null, phone: form.phone || null,
        national_id: form.national_id || null, joined_on: form.joined_on || null, salary: form.salary || 0,
        allowance: form.allowance || 0, tax: form.tax || 0,
        is_active: form.is_active, notes: form.notes || null,
    });
    if (!result.ok) {
        error.value = result.error;
        return;
    }
    employees.value = result.data.employees;
    mode.value = '';
    notice.value = 'Employee saved.';
}

function startPay(employee) {
    open('pay');
    Object.assign(pay, {
        employee_id: employee.id, name: employee.name, month: store.today.slice(0, 7), date: store.today,
        amount: employee.salary || '', deduct_advance: employee.advance > 0 ? Math.min(employee.advance, employee.salary) : '',
        account_id: moneyAccounts.value[0]?.id ?? null, advance: employee.advance,
    });
}

async function paySalary() {
    const result = await post('salary', {
        employee_id: pay.employee_id, month: pay.month, date: pay.date, amount: pay.amount,
        deduct_advance: pay.deduct_advance || 0, account_id: pay.account_id,
    });
    if (!result.ok) {
        error.value = result.error;
        return;
    }
    employees.value = result.data.employees;
    mode.value = '';
    notice.value = `Salary posted as ${result.data.voucher.number}.`;
}

function startAdvance(employee) {
    open('advance');
    Object.assign(advance, { employee_id: employee.id, name: employee.name, date: store.today, amount: '', account_id: moneyAccounts.value[0]?.id ?? null });
}

async function giveAdvance() {
    const money = store.accounts.find((a) => a.id === advance.account_id);
    const amount = Number(advance.amount);
    if (!money || !advancesAccount.value || !(amount > 0)) {
        error.value = 'Enter an amount and choose the account it is paid from.';
        return;
    }
    const result = await post('vouchers', {
        type: money.kind === 'bank' ? 'bank_payment' : 'cash_payment',
        date: advance.date,
        narration: `Advance to ${advance.name}`,
        payee: advance.name,
        lines: [
            { account_id: advancesAccount.value.id, debit: amount, credit: 0, party_type: 'employee', party_id: advance.employee_id, memo: 'Advance' },
            { account_id: money.id, debit: 0, credit: amount },
        ],
    });
    if (!result.ok) {
        error.value = result.error;
        return;
    }
    mode.value = '';
    notice.value = `Advance posted as ${result.data.voucher.number}.`;
    load();
}

const ledger = (employee) => emit('report', { name: 'party-ledger', params: { party: { type: 'employee', id: employee.id, name: employee.name } } });

onMounted(load);
</script>

<template>
    <div>
        <div v-if="store.can.post && !mode" class="acc-row acc-noprint" style="margin-bottom: 16px;">
            <button type="button" class="acc-btn acc-btn-primary" @click="edit()">New employee</button>
        </div>

        <form v-if="mode === 'form'" class="acc-card" @submit.prevent="save">
            <div class="acc-head">
                <h2>{{ form.id ? 'Edit employee' : 'New employee' }}</h2>
                <button type="button" class="acc-btn acc-btn-small" @click="mode = ''">Cancel</button>
            </div>
            <div class="acc-grid">
                <label class="acc-field">
                    <span>Name</span>
                    <input v-model="form.name" type="text" class="acc-input" maxlength="160" required>
                </label>
                <label class="acc-field">
                    <span>Employee number</span>
                    <input v-model="form.code" type="text" class="acc-input" maxlength="40">
                </label>
                <label class="acc-field">
                    <span>Job title</span>
                    <input v-model="form.designation" type="text" class="acc-input" maxlength="120">
                </label>
                <label class="acc-field">
                    <span>Phone</span>
                    <input v-model="form.phone" type="text" class="acc-input" maxlength="40">
                </label>
                <label class="acc-field">
                    <span>National ID (CNIC)</span>
                    <input v-model="form.national_id" type="text" class="acc-input" maxlength="40">
                </label>
                <label class="acc-field">
                    <span>Joined on</span>
                    <input v-model="form.joined_on" type="date" class="acc-input">
                </label>
                <label class="acc-field">
                    <span>Monthly salary</span>
                    <input v-model="form.salary" type="number" min="0" step="0.01" class="acc-input acc-num">
                </label>
                <label class="acc-field">
                    <span>Monthly allowances</span>
                    <input v-model="form.allowance" type="number" min="0" step="0.01" class="acc-input acc-num">
                </label>
                <label class="acc-field">
                    <span>Monthly income tax to hold back</span>
                    <input v-model="form.tax" type="number" min="0" step="0.01" class="acc-input acc-num">
                </label>
            </div>
            <label class="acc-field" style="margin-top: 12px;">
                <span>Notes</span>
                <input v-model="form.notes" type="text" class="acc-input" maxlength="255">
            </label>
            <label v-if="form.id" style="display: flex; gap: 8px; align-items: center; margin-top: 12px;">
                <input v-model="form.is_active" type="checkbox">
                <span>Still working here</span>
            </label>
            <p v-if="error" class="acc-message acc-message-bad">{{ error }}</p>
            <button type="submit" class="acc-btn acc-btn-primary" style="margin-top: 16px;">Save employee</button>
        </form>

        <form v-if="mode === 'pay'" class="acc-card" @submit.prevent="paySalary">
            <div class="acc-head">
                <h2>Pay salary: {{ pay.name }}</h2>
                <button type="button" class="acc-btn acc-btn-small" @click="mode = ''">Cancel</button>
            </div>
            <div class="acc-grid">
                <label class="acc-field">
                    <span>Salary month</span>
                    <input v-model="pay.month" type="month" class="acc-input" required>
                </label>
                <label class="acc-field">
                    <span>Paid on</span>
                    <input v-model="pay.date" type="date" class="acc-input" required>
                </label>
                <label class="acc-field">
                    <span>Salary</span>
                    <input v-model="pay.amount" type="number" min="0.01" step="0.01" class="acc-input acc-num" required>
                </label>
                <label class="acc-field">
                    <span>Advance to recover (owes {{ figure(pay.advance) || '0.00' }})</span>
                    <input v-model="pay.deduct_advance" type="number" min="0" step="0.01" class="acc-input acc-num">
                </label>
                <label class="acc-field">
                    <span>Paid from</span>
                    <select v-model="pay.account_id" class="acc-select" required>
                        <option v-for="entry in moneyAccounts" :key="entry.id" :value="entry.id">{{ accountLabel(entry) }}</option>
                    </select>
                </label>
            </div>
            <p class="acc-small acc-muted" style="margin: 12px 0 0;">
                Paid out: {{ figure(Math.max(0, Number(pay.amount || 0) - Number(pay.deduct_advance || 0))) || '0.00' }}
            </p>
            <p v-if="error" class="acc-message acc-message-bad">{{ error }}</p>
            <button type="submit" class="acc-btn acc-btn-primary" style="margin-top: 16px;">Post salary</button>
        </form>

        <form v-if="mode === 'advance'" class="acc-card" @submit.prevent="giveAdvance">
            <div class="acc-head">
                <h2>Advance to {{ advance.name }}</h2>
                <button type="button" class="acc-btn acc-btn-small" @click="mode = ''">Cancel</button>
            </div>
            <div class="acc-grid">
                <label class="acc-field">
                    <span>Date</span>
                    <input v-model="advance.date" type="date" class="acc-input" required>
                </label>
                <label class="acc-field">
                    <span>Amount</span>
                    <input v-model="advance.amount" type="number" min="0.01" step="0.01" class="acc-input acc-num" required>
                </label>
                <label class="acc-field">
                    <span>Paid from</span>
                    <select v-model="advance.account_id" class="acc-select" required>
                        <option v-for="entry in moneyAccounts" :key="entry.id" :value="entry.id">{{ accountLabel(entry) }}</option>
                    </select>
                </label>
            </div>
            <p v-if="error" class="acc-message acc-message-bad">{{ error }}</p>
            <button type="submit" class="acc-btn acc-btn-primary" style="margin-top: 16px;">Post advance</button>
        </form>

        <p v-if="notice" class="acc-message acc-message-ok">{{ notice }}</p>
        <p v-if="error && !mode" class="acc-message acc-message-bad">{{ error }}</p>

        <section class="acc-card">
            <div class="acc-head">
                <h2>Employees</h2>
                <button type="button" class="acc-btn acc-btn-small acc-noprint" @click="downloadTable(table, 'employees')">Export CSV</button>
            </div>
            <div class="acc-table-wrap">
                <table ref="table" class="acc-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Job title</th>
                            <th>Phone</th>
                            <th>Joined</th>
                            <th class="acc-num">Salary</th>
                            <th class="acc-num">Advance owed</th>
                            <th class="acc-noprint" />
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="employee in employees" :key="employee.id">
                            <td>
                                <button type="button" class="acc-link" @click="ledger(employee)">{{ employee.name }}</button>
                                <span v-if="!employee.is_active" class="acc-badge acc-badge-void">Left</span>
                            </td>
                            <td>{{ employee.designation }}</td>
                            <td>{{ employee.phone }}</td>
                            <td style="white-space: nowrap;">{{ employee.joined_on }}</td>
                            <td class="acc-num">{{ figure(employee.salary) }}</td>
                            <td class="acc-num">{{ figure(employee.advance) }}</td>
                            <td class="acc-noprint">
                                <div v-if="store.can.post" class="acc-row" style="gap: 6px; flex-wrap: nowrap;">
                                    <button type="button" class="acc-btn acc-btn-small" @click="startPay(employee)">Pay salary</button>
                                    <button type="button" class="acc-btn acc-btn-small" @click="startAdvance(employee)">Advance</button>
                                    <button type="button" class="acc-btn acc-btn-small" @click="edit(employee)">Edit</button>
                                </div>
                            </td>
                        </tr>
                        <tr v-if="!employees.length">
                            <td colspan="7" class="acc-muted">No employees recorded yet.</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </section>
    </div>
</template>
