<script setup>
/** Voucher list with filters and the buttons that start a new voucher. */
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { downloadTable, figure, get, store, typeLabel, TYPE_LABELS } from '../store.js';
import VoucherForm from './VoucherForm.vue';

const props = defineProps({
    // Limit the screen to one voucher type (the Expenses section).
    preset: { type: String, default: '' },
});

const filters = reactive({ type: props.preset, from: '', to: '', q: '', status: '' });
const list = reactive({ rows: [], total: 0, page: 1, per_page: 50 });
const loading = ref(false);
const error = ref('');
const creating = ref('');
const notice = ref('');
const table = ref(null);

const creatable = computed(() => {
    if (!store.can.post) {
        return [];
    }
    if (props.preset) {
        return [props.preset];
    }
    return ['customer_receipt', 'supplier_payment', 'journal', 'cash_payment', 'cash_receipt', 'bank_payment', 'bank_receipt', 'expense',
        ...(store.can.manage ? ['opening'] : [])];
});

const LABELS = { customer_receipt: 'Customer receipt', supplier_payment: 'Supplier payment' };
const newLabel = (type) => (LABELS[type] || typeLabel(type)).toLowerCase();

const pages = computed(() => Math.max(1, Math.ceil(list.total / list.per_page)));

async function load(page = 1) {
    loading.value = true;
    const result = await get('vouchers', { ...filters, page });
    loading.value = false;
    if (!result.ok) {
        error.value = result.error;
        return;
    }
    error.value = '';
    Object.assign(list, result.data);
}

function saved(voucher) {
    creating.value = '';
    notice.value = `${voucher.number} posted.`;
    load(1);
}

function clearFilters() {
    Object.assign(filters, { type: props.preset, from: '', to: '', q: '', status: '' });
    load(1);
}

onMounted(() => load(1));
watch(() => store.voucherChanged, () => load(list.page));
</script>

<template>
    <div>
        <div v-if="creatable.length && !creating" class="acc-row acc-noprint" style="margin-bottom: 16px;">
            <button
                v-for="type in creatable"
                :key="type"
                type="button"
                class="acc-btn"
                :class="{ 'acc-btn-primary': creatable.length === 1 }"
                @click="creating = type; notice = ''"
            >
                New {{ newLabel(type) }}
            </button>
        </div>

        <VoucherForm v-if="creating" :type="creating" @saved="saved" @cancel="creating = ''" />

        <p v-if="notice" class="acc-message acc-message-ok">{{ notice }}</p>

        <section class="acc-card">
            <div class="acc-head">
                <h2>{{ preset === 'expense' ? 'Expenses' : 'Vouchers' }}</h2>
                <button type="button" class="acc-btn acc-btn-small acc-noprint" @click="downloadTable(table, 'vouchers')">
                    Export CSV
                </button>
            </div>

            <form class="acc-row acc-noprint" style="margin-bottom: 12px;" @submit.prevent="load(1)">
                <label v-if="!preset" class="acc-field" style="width: 180px;">
                    <span>Type</span>
                    <select v-model="filters.type" class="acc-select">
                        <option value="">All types</option>
                        <option v-for="(label, type) in TYPE_LABELS" :key="type" :value="type">{{ label }}</option>
                    </select>
                </label>
                <label class="acc-field" style="width: 150px;">
                    <span>From</span>
                    <input v-model="filters.from" type="date" class="acc-input">
                </label>
                <label class="acc-field" style="width: 150px;">
                    <span>To</span>
                    <input v-model="filters.to" type="date" class="acc-input">
                </label>
                <label class="acc-field" style="width: 130px;">
                    <span>Status</span>
                    <select v-model="filters.status" class="acc-select">
                        <option value="">All</option>
                        <option value="posted">Posted</option>
                        <option value="void">Void</option>
                    </select>
                </label>
                <label class="acc-field" style="flex: 1; min-width: 160px;">
                    <span>Search</span>
                    <input v-model="filters.q" type="search" class="acc-input" placeholder="Number, party, narration">
                </label>
                <button type="submit" class="acc-btn">Show</button>
                <button type="button" class="acc-btn" @click="clearFilters">Clear</button>
            </form>

            <p v-if="error" class="acc-message acc-message-bad">{{ error }}</p>

            <div class="acc-table-wrap">
                <table ref="table" class="acc-table">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Number</th>
                            <th>Type</th>
                            <th>Party</th>
                            <th>Narration</th>
                            <th class="acc-num">Amount</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="row in list.rows" :key="row.id">
                            <td style="white-space: nowrap;">{{ row.date }}</td>
                            <td>
                                <button type="button" class="acc-link" @click="store.openVoucher = row.id">
                                    {{ row.number }}
                                </button>
                            </td>
                            <td>{{ typeLabel(row.type) }}</td>
                            <td>{{ row.payee }}</td>
                            <td>{{ row.narration }}</td>
                            <td class="acc-num">{{ figure(row.amount) }}</td>
                            <td>
                                <span class="acc-badge" :class="{ 'acc-badge-void': row.status === 'void' }">
                                    {{ row.status === 'void' ? 'Void' : 'Posted' }}
                                </span>
                            </td>
                        </tr>
                        <tr v-if="!list.rows.length">
                            <td colspan="7" class="acc-muted">
                                {{ loading ? 'Loading...' : 'No vouchers match.' }}
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <div v-if="pages > 1" class="acc-row acc-noprint" style="margin-top: 12px;">
                <button type="button" class="acc-btn acc-btn-small" :disabled="list.page <= 1" @click="load(list.page - 1)">
                    Previous
                </button>
                <span class="acc-muted">Page {{ list.page }} of {{ pages }} ({{ list.total }} vouchers)</span>
                <button type="button" class="acc-btn acc-btn-small" :disabled="list.page >= pages" @click="load(list.page + 1)">
                    Next
                </button>
            </div>
        </section>
    </div>
</template>
