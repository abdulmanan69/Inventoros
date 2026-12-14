<script setup>
/**
 * Payroll: daily attendance, then one payslip per employee per month.
 * A payslip posts the salary voucher: pay earned, tax held back, advance
 * recovered and the net amount paid out.
 */
import { computed, onMounted, reactive, ref } from 'vue';
import PrintBrand from './PrintBrand.vue';
import { accountLabel, accountsOf, confirmBox, downloadTable, figure, get, money, post, store } from '../store.js';

const STATUSES = [
    { value: '', label: 'Not marked' },
    { value: 'present', label: 'Present' },
    { value: 'absent', label: 'Absent (unpaid)' },
    { value: 'half', label: 'Half day' },
    { value: 'leave', label: 'Paid leave' },
    { value: 'holiday', label: 'Holiday' },
];

const tab = ref('payslips');
const error = ref('');
const notice = ref('');
const moneyAccounts = computed(() => accountsOf((a) => ['cash', 'bank'].includes(a.kind)));

// ------------------------------------------------------------- attendance
const day = ref(store.today);
const sheet = ref([]);
const saving = ref(false);

async function loadDay() {
    error.value = '';
    const result = await get('attendance', { date: day.value });
    if (result.ok) {
        sheet.value = result.data.rows;
    } else {
        error.value = result.error;
    }
}

function markAll(status) {
    sheet.value.forEach((row) => {
        row.status = status;
    });
}

async function saveDay() {
    if (!sheet.value.length) {
        return;
    }
    saving.value = true;
    error.value = '';
    const result = await post('attendance', {
        date: day.value,
        rows: sheet.value.map((row) => ({ employee_id: row.employee_id, status: row.status || null, note: row.note || null })),
    });
    saving.value = false;
    if (!result.ok) {
        error.value = result.error;
        return;
    }
    sheet.value = result.data.rows;
    notice.value = `Attendance saved for ${day.value}.`;
}

// --------------------------------------------------------------- payslips
const month = ref(store.today.slice(0, 7));
const payroll = ref({ month: month.value, days: 0, rows: [] });
const table = ref(null);
const mode = ref('');
const slip = ref(null);
const form = reactive({ employee_id: null, name: '', advance: 0, date: store.today, account_id: null, basic: '', allowances: '', overtime: '', absent_deduction: '', other_deduction: '', tax: '', deduct_advance: '', notes: '' });

async function loadMonth() {
    error.value = '';
    const result = await get('payroll', { month: month.value });
    if (result.ok) {
        payroll.value = result.data;
    } else {
        error.value = result.error;
    }
}

const n = (value) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
};
const earned = computed(() => n(form.basic) + n(form.allowances) + n(form.overtime) - n(form.absent_deduction) - n(form.other_deduction));
const net = computed(() => Math.round((earned.value - n(form.tax) - n(form.deduct_advance)) * 100) / 100);

function startSlip(row) {
    mode.value = 'form';
    error.value = '';
    notice.value = '';
    const s = row.suggested;
    Object.assign(form, {
        employee_id: row.employee_id, name: row.name, advance: row.advance, date: store.today,
        account_id: moneyAccounts.value[0]?.id ?? null,
        basic: s.basic || '', allowances: s.allowances || '', overtime: '', absent_deduction: s.absent_deduction || '',
        other_deduction: '', tax: s.tax || '', deduct_advance: s.deduct_advance || '', notes: '',
    });
}

async function saveSlip() {
    error.value = '';
    const result = await post('payslips', {
        employee_id: form.employee_id, month: month.value, date: form.date, account_id: form.account_id,
        basic: n(form.basic), allowances: n(form.allowances), overtime: n(form.overtime),
        absent_deduction: n(form.absent_deduction), other_deduction: n(form.other_deduction),
        tax: n(form.tax), deduct_advance: n(form.deduct_advance), notes: form.notes || null,
    });
    if (!result.ok) {
        error.value = result.error;
        return;
    }
    payroll.value = result.data;
    mode.value = '';
    notice.value = `Payslip posted for ${form.name}.`;
}

function view(row) {
    slip.value = row;
    mode.value = 'view';
    error.value = '';
}

async function cancelSlip(row) {
    if (!await confirmBox(`Cancel the ${month.value} payslip of ${row.name}? Its salary voucher will be voided.`)) {
        return;
    }
    error.value = '';
    const result = await post(`payslips/${row.payslip.id}/void`, { month: month.value });
    if (!result.ok) {
        error.value = result.error;
        return;
    }
    payroll.value = result.data;
    mode.value = '';
    notice.value = 'Payslip cancelled.';
}

const totalNet = computed(() => payroll.value.rows.reduce((sum, row) => sum + (row.payslip ? row.payslip.net : 0), 0));
const slipEarned = computed(() => {
    const p = slip.value?.payslip;
    return p ? p.basic + p.allowances + p.overtime : 0;
});
const slipDeducted = computed(() => {
    const p = slip.value?.payslip;
    return p ? p.absent_deduction + p.other_deduction + p.tax + p.advance_recovered : 0;
});
const print = () => window.print();

function show(name) {
    tab.value = name;
    mode.value = '';
    error.value = '';
    notice.value = '';
    if (name === 'attendance') {
        loadDay();
    } else {
        loadMonth();
    }
}

onMounted(loadMonth);
</script>

<template>
    <div>
        <div class="acc-row acc-noprint" style="margin-bottom: 16px;">
            <button type="button" class="acc-btn" :class="{ 'acc-btn-primary': tab === 'payslips' }" @click="show('payslips')">Payslips</button>
            <button type="button" class="acc-btn" :class="{ 'acc-btn-primary': tab === 'attendance' }" @click="show('attendance')">Attendance</button>
        </div>

        <p v-if="notice" class="acc-message acc-message-ok acc-noprint">{{ notice }}</p>
        <p v-if="error && mode !== 'form'" class="acc-message acc-message-bad acc-noprint">{{ error }}</p>

        <!-- Attendance -->
        <section v-if="tab === 'attendance'" class="acc-card">
            <div class="acc-head">
                <h2>Attendance</h2>
                <div class="acc-row">
                    <input v-model="day" type="date" class="acc-input" aria-label="Day" style="width: 160px;" @change="loadDay">
                    <template v-if="store.can.post">
                        <button type="button" class="acc-btn acc-btn-small" @click="markAll('present')">All present</button>
                        <button type="button" class="acc-btn acc-btn-small" @click="markAll('holiday')">Holiday</button>
                    </template>
                </div>
            </div>
            <div class="acc-table-wrap">
                <table class="acc-table">
                    <thead>
                        <tr><th>Employee</th><th>Job title</th><th style="width: 200px;">Mark</th><th>Note</th></tr>
                    </thead>
                    <tbody>
                        <tr v-for="row in sheet" :key="row.employee_id">
                            <td>{{ row.name }}</td>
                            <td>{{ row.designation }}</td>
                            <td>
                                <select v-model="row.status" class="acc-select" :aria-label="`Mark for ${row.name}`" :disabled="!store.can.post">
                                    <option v-for="entry in STATUSES" :key="entry.value" :value="entry.value">{{ entry.label }}</option>
                                </select>
                            </td>
                            <td><input v-model="row.note" type="text" class="acc-input" maxlength="120" :aria-label="`Note for ${row.name}`" :disabled="!store.can.post"></td>
                        </tr>
                        <tr v-if="!sheet.length">
                            <td colspan="4" class="acc-muted">No employees yet. Add them under Employees.</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <button v-if="store.can.post && sheet.length" type="button" class="acc-btn acc-btn-primary" style="margin-top: 16px;" :disabled="saving" @click="saveDay">
                {{ saving ? 'Saving...' : 'Save attendance' }}
            </button>
        </section>

        <!-- Payslips -->
        <template v-else>
            <form v-if="mode === 'form'" class="acc-card acc-noprint" @submit.prevent="saveSlip">
                <div class="acc-head">
                    <h2>Payslip {{ month }}: {{ form.name }}</h2>
                    <button type="button" class="acc-btn acc-btn-small" @click="mode = ''">Cancel</button>
                </div>
                <div class="acc-grid">
                    <label class="acc-field">
                        <span>Basic salary</span>
                        <input v-model="form.basic" type="number" min="0" step="0.01" class="acc-input acc-num">
                    </label>
                    <label class="acc-field">
                        <span>Allowances</span>
                        <input v-model="form.allowances" type="number" min="0" step="0.01" class="acc-input acc-num">
                    </label>
                    <label class="acc-field">
                        <span>Overtime or bonus</span>
                        <input v-model="form.overtime" type="number" min="0" step="0.01" class="acc-input acc-num">
                    </label>
                    <label class="acc-field">
                        <span>Deduction for absent days</span>
                        <input v-model="form.absent_deduction" type="number" min="0" step="0.01" class="acc-input acc-num">
                    </label>
                    <label class="acc-field">
                        <span>Other deductions (fines, late)</span>
                        <input v-model="form.other_deduction" type="number" min="0" step="0.01" class="acc-input acc-num">
                    </label>
                    <label class="acc-field">
                        <span>Income tax held back</span>
                        <input v-model="form.tax" type="number" min="0" step="0.01" class="acc-input acc-num">
                    </label>
                    <label class="acc-field">
                        <span>Advance to recover (owes {{ figure(form.advance) || '0.00' }})</span>
                        <input v-model="form.deduct_advance" type="number" min="0" step="0.01" class="acc-input acc-num">
                    </label>
                    <label class="acc-field">
                        <span>Paid on</span>
                        <input v-model="form.date" type="date" class="acc-input" required>
                    </label>
                    <label class="acc-field">
                        <span>Paid from</span>
                        <select v-model="form.account_id" class="acc-select" required>
                            <option v-for="entry in moneyAccounts" :key="entry.id" :value="entry.id">{{ accountLabel(entry) }}</option>
                        </select>
                    </label>
                </div>
                <label class="acc-field" style="margin-top: 12px;">
                    <span>Notes</span>
                    <input v-model="form.notes" type="text" class="acc-input" maxlength="255">
                </label>
                <p style="margin: 12px 0 0;">
                    Pay earned {{ figure(earned) || '0.00' }} · Net to pay <strong :class="{ 'acc-neg': net < 0 }">{{ money(net) }}</strong>
                </p>
                <p v-if="error" class="acc-message acc-message-bad">{{ error }}</p>
                <button type="submit" class="acc-btn acc-btn-primary" style="margin-top: 16px;">Post payslip</button>
            </form>

            <section v-if="mode === 'view' && slip" class="acc-card acc-print">
                <PrintBrand />
                <div class="acc-head">
                    <div>
                        <h2>Payslip {{ payroll.month }}</h2>
                        <div class="acc-muted acc-small">{{ store.organization }}</div>
                    </div>
                    <div class="acc-row acc-noprint">
                        <button type="button" class="acc-btn acc-btn-small" @click="print">Print</button>
                        <button type="button" class="acc-btn acc-btn-small" @click="mode = ''">Close</button>
                    </div>
                </div>
                <div class="acc-grid">
                    <div><span class="acc-muted acc-small">Employee</span><br>{{ slip.name }}</div>
                    <div v-if="slip.code"><span class="acc-muted acc-small">Employee number</span><br>{{ slip.code }}</div>
                    <div v-if="slip.designation"><span class="acc-muted acc-small">Job title</span><br>{{ slip.designation }}</div>
                    <div v-if="slip.national_id"><span class="acc-muted acc-small">National ID</span><br>{{ slip.national_id }}</div>
                    <div><span class="acc-muted acc-small">Paid on</span><br>{{ slip.payslip.paid_on }}</div>
                    <div><span class="acc-muted acc-small">Days</span><br>{{ slip.payslip.days }} in month · {{ slip.payslip.present }} present · {{ slip.payslip.absent }} absent · {{ slip.payslip.leave }} leave</div>
                </div>
                <div class="acc-two" style="margin-top: 16px;">
                    <div class="acc-table-wrap">
                        <table class="acc-table">
                            <thead><tr><th>Earnings</th><th class="acc-num">Amount</th></tr></thead>
                            <tbody>
                                <tr><td>Basic salary</td><td class="acc-num">{{ figure(slip.payslip.basic) || '0.00' }}</td></tr>
                                <tr><td>Allowances</td><td class="acc-num">{{ figure(slip.payslip.allowances) || '0.00' }}</td></tr>
                                <tr><td>Overtime or bonus</td><td class="acc-num">{{ figure(slip.payslip.overtime) || '0.00' }}</td></tr>
                                <tr class="acc-total"><td>Total earnings</td><td class="acc-num">{{ figure(slipEarned) || '0.00' }}</td></tr>
                            </tbody>
                        </table>
                    </div>
                    <div class="acc-table-wrap">
                        <table class="acc-table">
                            <thead><tr><th>Deductions</th><th class="acc-num">Amount</th></tr></thead>
                            <tbody>
                                <tr><td>Absent days</td><td class="acc-num">{{ figure(slip.payslip.absent_deduction) || '0.00' }}</td></tr>
                                <tr><td>Other deductions</td><td class="acc-num">{{ figure(slip.payslip.other_deduction) || '0.00' }}</td></tr>
                                <tr><td>Income tax</td><td class="acc-num">{{ figure(slip.payslip.tax) || '0.00' }}</td></tr>
                                <tr><td>Advance recovered</td><td class="acc-num">{{ figure(slip.payslip.advance_recovered) || '0.00' }}</td></tr>
                                <tr class="acc-total"><td>Total deductions</td><td class="acc-num">{{ figure(slipDeducted) || '0.00' }}</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
                <p style="margin: 16px 0 0; font-size: 1.1em;">Net pay: <strong>{{ money(slip.payslip.net) }}</strong> · paid from {{ slip.payslip.paid_from }}</p>
                <p v-if="slip.payslip.notes" class="acc-muted" style="margin: 8px 0 0;">{{ slip.payslip.notes }}</p>
                <div class="acc-row" style="margin-top: 48px; justify-content: space-between;">
                    <span>Employer signature: ____________________</span>
                    <span>Employee signature: ____________________</span>
                </div>
                <PrintBrand part="bottom" />
            </section>

            <section class="acc-card" :class="{ 'acc-print': mode !== 'view' }">
                <PrintBrand />
                <div class="acc-head">
                    <div>
                        <h2>Payroll for {{ payroll.month }}</h2>
                        <div class="acc-muted acc-small">{{ payroll.days }} days in the month · net paid so far {{ money(totalNet) }}</div>
                    </div>
                    <div class="acc-row acc-noprint">
                        <input v-model="month" type="month" class="acc-input" aria-label="Month" style="width: 170px;" @change="loadMonth">
                        <button type="button" class="acc-btn acc-btn-small" @click="downloadTable(table, `payroll-${payroll.month}`)">Export CSV</button>
                    </div>
                </div>
                <div class="acc-table-wrap">
                    <table ref="table" class="acc-table">
                        <thead>
                            <tr>
                                <th>Employee</th>
                                <th class="acc-num">Present</th>
                                <th class="acc-num">Absent</th>
                                <th class="acc-num">Leave</th>
                                <th class="acc-num">Salary</th>
                                <th class="acc-num">Deductions</th>
                                <th class="acc-num">Net pay</th>
                                <th>Payslip</th>
                                <th class="acc-noprint" />
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="row in payroll.rows" :key="row.employee_id">
                                <td>{{ row.name }}</td>
                                <td class="acc-num">{{ row.attendance.present }}</td>
                                <td class="acc-num">{{ row.attendance.absent }}</td>
                                <td class="acc-num">{{ row.attendance.leave }}</td>
                                <template v-if="row.payslip">
                                    <td class="acc-num">{{ figure(row.payslip.basic + row.payslip.allowances + row.payslip.overtime) }}</td>
                                    <td class="acc-num">{{ figure(row.payslip.absent_deduction + row.payslip.other_deduction + row.payslip.tax + row.payslip.advance_recovered) }}</td>
                                    <td class="acc-num">{{ figure(row.payslip.net) || '0.00' }}</td>
                                    <td>
                                        <button v-if="row.payslip.voucher_id" type="button" class="acc-link" @click="store.openVoucher = row.payslip.voucher_id">{{ row.payslip.voucher }}</button>
                                    </td>
                                </template>
                                <template v-else>
                                    <td class="acc-num">{{ figure(row.suggested.basic + row.suggested.allowances) }}</td>
                                    <td class="acc-num">{{ figure(row.suggested.absent_deduction + row.suggested.tax + row.suggested.deduct_advance) }}</td>
                                    <td class="acc-num acc-muted">{{ figure(row.suggested.basic + row.suggested.allowances - row.suggested.absent_deduction - row.suggested.tax - row.suggested.deduct_advance) }}</td>
                                    <td class="acc-muted">Not paid yet</td>
                                </template>
                                <td class="acc-noprint">
                                    <div class="acc-row" style="gap: 6px; flex-wrap: nowrap;">
                                        <template v-if="row.payslip">
                                            <button type="button" class="acc-btn acc-btn-small" @click="view(row)">View</button>
                                            <button v-if="store.can.manage" type="button" class="acc-btn acc-btn-small" @click="cancelSlip(row)">Cancel</button>
                                        </template>
                                        <button v-else-if="store.can.post" type="button" class="acc-btn acc-btn-small" @click="startSlip(row)">Make payslip</button>
                                    </div>
                                </td>
                            </tr>
                            <tr v-if="!payroll.rows.length">
                                <td colspan="9" class="acc-muted">No employees yet. Add them under Employees.</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <PrintBrand part="bottom" />
            </section>
        </template>
    </div>
</template>
