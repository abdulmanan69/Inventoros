<script setup>
/**
 * Bank reconciliation: tick the entries that show on the bank statement.
 * What is left unticked explains the gap between the books and the bank.
 */
import { computed, onMounted, reactive, ref } from 'vue';
import PrintBrand from './PrintBrand.vue';
import { accountLabel, accountsOf, downloadTable, figure, get, money, post, store } from '../store.js';

const accounts = computed(() => accountsOf((a) => ['bank', 'cash'].includes(a.kind)).sort((a, b) => (a.kind === 'bank' ? 0 : 1) - (b.kind === 'bank' ? 0 : 1)));
const params = reactive({ account_id: null, to: store.today, all: false, statement: '' });
const data = ref(null);
const picked = ref([]);
const error = ref('');
const notice = ref('');
const loading = ref(false);
const table = ref(null);
const print = () => window.print();

async function load() {
    error.value = '';
    if (!params.account_id) {
        error.value = 'Add a bank account under "Accounts and banks" first.';
        return;
    }
    loading.value = true;
    const result = await get('reconciliation', { account_id: params.account_id, to: params.to, all: params.all ? 1 : 0 });
    loading.value = false;
    if (!result.ok) {
        error.value = result.error;
        return;
    }
    data.value = result.data;
    picked.value = [];
}

const hasStatement = computed(() => params.statement !== '' && params.statement !== null);
const difference = computed(() => (data.value && hasStatement.value
    ? Math.round((Number(params.statement) - data.value.cleared_balance) * 100) / 100
    : null));
const pickedTotal = computed(() => (data.value?.lines || [])
    .filter((line) => picked.value.includes(line.id))
    .reduce((sum, line) => sum + line.debit - line.credit, 0));

function toggleAll(event) {
    picked.value = event.target.checked ? data.value.lines.map((line) => line.id) : [];
}

async function mark(cleared) {
    if (!picked.value.length) {
        error.value = 'Tick at least one entry.';
        return;
    }
    error.value = '';
    const result = await post('reconcile', {
        account_id: params.account_id, line_ids: picked.value, cleared_on: cleared ? params.to : null,
    });
    if (!result.ok) {
        error.value = result.error;
        return;
    }
    notice.value = cleared
        ? `${result.data.changed} entries marked as cleared on ${params.to}.`
        : `${result.data.changed} entries marked as not cleared.`;
    load();
}

onMounted(() => {
    params.account_id = accounts.value[0]?.id ?? null;
    if (params.account_id) {
        load();
    }
});
</script>

<template>
    <div>
        <form class="acc-card acc-noprint" @submit.prevent="load">
            <div class="acc-row">
                <label class="acc-field" style="flex: 1; min-width: 220px;">
                    <span>Bank account</span>
                    <select v-model="params.account_id" class="acc-select">
                        <option v-for="entry in accounts" :key="entry.id" :value="entry.id">{{ accountLabel(entry) }}</option>
                    </select>
                </label>
                <label class="acc-field" style="width: 160px;">
                    <span>Statement date</span>
                    <input v-model="params.to" type="date" class="acc-input" required>
                </label>
                <label class="acc-field" style="width: 190px;">
                    <span>Closing balance on statement</span>
                    <input v-model="params.statement" type="number" step="0.01" class="acc-input acc-num">
                </label>
                <label style="display: flex; gap: 8px; align-items: center;">
                    <input v-model="params.all" type="checkbox">
                    <span>Show cleared entries of this month too</span>
                </label>
                <button type="submit" class="acc-btn acc-btn-primary" :disabled="loading">{{ loading ? 'Working...' : 'Show' }}</button>
            </div>
            <p v-if="error" class="acc-message acc-message-bad">{{ error }}</p>
            <p v-if="notice" class="acc-message acc-message-ok">{{ notice }}</p>
        </form>

        <template v-if="data">
            <div class="acc-tiles">
                <div class="acc-tile">
                    <span>Balance in the books</span>
                    <strong>{{ money(data.book_balance) }}</strong>
                </div>
                <div class="acc-tile">
                    <span>Deposits not yet at the bank</span>
                    <strong>{{ money(data.uncleared_deposits) }}</strong>
                </div>
                <div class="acc-tile">
                    <span>Payments not yet at the bank</span>
                    <strong>{{ money(data.uncleared_payments) }}</strong>
                </div>
                <div class="acc-tile">
                    <span>Statement should show</span>
                    <strong>{{ money(data.cleared_balance) }}</strong>
                </div>
                <div v-if="difference !== null" class="acc-tile">
                    <span>Difference from the statement</span>
                    <strong :class="difference === 0 ? 'acc-pos' : 'acc-neg'">{{ money(difference) }}</strong>
                    <small>{{ difference === 0 ? 'Reconciled.' : 'Tick more entries, or add what is missing (bank charges, profit, direct deposits).' }}</small>
                </div>
            </div>

            <section class="acc-card acc-print" style="margin-top: 16px;">
                <PrintBrand />
                <div class="acc-head">
                    <div>
                        <h2>{{ params.all ? 'Entries' : 'Entries not yet on the statement' }}</h2>
                        <div class="acc-muted acc-small">{{ store.organization }} · {{ data.account.code }} {{ data.account.name }} · up to {{ data.to }}</div>
                    </div>
                    <div class="acc-row acc-noprint">
                        <span v-if="picked.length" class="acc-small acc-muted">{{ picked.length }} ticked · {{ figure(pickedTotal) || '0.00' }}</span>
                        <template v-if="store.can.post">
                            <button type="button" class="acc-btn acc-btn-primary acc-btn-small" @click="mark(true)">Mark as cleared</button>
                            <button v-if="params.all" type="button" class="acc-btn acc-btn-small" @click="mark(false)">Mark as not cleared</button>
                        </template>
                        <button type="button" class="acc-btn acc-btn-small" @click="print">Print</button>
                        <button type="button" class="acc-btn acc-btn-small" @click="downloadTable(table, 'bank-reconciliation')">Export CSV</button>
                    </div>
                </div>
                <div class="acc-table-wrap">
                    <table ref="table" class="acc-table">
                        <thead>
                            <tr>
                                <th class="acc-noprint" style="width: 36px;">
                                    <input type="checkbox" aria-label="Tick all" :checked="data.lines.length > 0 && picked.length === data.lines.length" @change="toggleAll">
                                </th>
                                <th>Date</th>
                                <th>Voucher</th>
                                <th>Details</th>
                                <th>Reference</th>
                                <th class="acc-num">Deposit</th>
                                <th class="acc-num">Payment</th>
                                <th>Cleared on</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="line in data.lines" :key="line.id">
                                <td class="acc-noprint">
                                    <input v-model="picked" type="checkbox" :value="line.id" :aria-label="`Tick ${line.number}`">
                                </td>
                                <td style="white-space: nowrap;">{{ line.date }}</td>
                                <td><button type="button" class="acc-link" @click="store.openVoucher = line.voucher_id">{{ line.number }}</button></td>
                                <td>{{ line.details }}</td>
                                <td>{{ line.reference }}</td>
                                <td class="acc-num">{{ figure(line.debit) }}</td>
                                <td class="acc-num">{{ figure(line.credit) }}</td>
                                <td style="white-space: nowrap;">{{ line.cleared_on }}</td>
                            </tr>
                            <tr v-if="!data.lines.length">
                                <td colspan="8" class="acc-muted">Nothing outstanding. Every entry up to this date is cleared.</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <PrintBrand part="bottom" />
            </section>
        </template>
    </div>
</template>
