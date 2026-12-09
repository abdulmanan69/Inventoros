<script setup>
/**
 * Cheques received and issued, most of them post-dated. A cheque sits in
 * "Cheques in hand" or "Post-dated cheques issued" until the bank pays it
 * or sends it back.
 */
import { computed, onMounted, reactive, ref } from 'vue';
import { accountLabel, accountsOf, confirmBox, downloadTable, figure, get, money, post, store } from '../store.js';
import PartyPicker from './PartyPicker.vue';

const data = ref({ rows: [], pending_received: 0, pending_issued: 0 });
const filter = ref('pending');
const error = ref('');
const notice = ref('');
const mode = ref('');
const table = ref(null);

const bankAccounts = computed(() => accountsOf((a) => a.kind === 'bank'));
const otherAccounts = computed(() => accountsOf((a) => !['cash', 'bank'].includes(a.kind) && !['cheques_in_hand', 'cheques_issued'].includes(a.system_key)));

const form = reactive({ direction: 'received', party: null, party_name: '', account_id: null, cheque_no: '', bank_name: '', bank_account_id: null, cheque_date: store.today, date: store.today, amount: '', notes: '' });
const settle = reactive({ id: null, action: 'clear', label: '', received: true, date: store.today, bank_account_id: null });

const rows = computed(() => data.value.rows.filter((row) => !filter.value || row.status === filter.value));

async function load() {
    const result = await get('cheques');
    if (result.ok) {
        data.value = result.data;
    } else {
        error.value = result.error;
    }
}

function start(direction) {
    mode.value = 'form';
    error.value = '';
    notice.value = '';
    Object.assign(form, {
        direction, party: null, party_name: '', account_id: null, cheque_no: '', bank_name: '',
        bank_account_id: bankAccounts.value[0]?.id ?? null, cheque_date: store.today, date: store.today, amount: '', notes: '',
    });
}

async function save() {
    error.value = '';
    const result = await post('cheques', {
        direction: form.direction,
        party_type: form.party?.type || null,
        party_id: form.party?.id || null,
        party_name: form.party ? null : (form.party_name || null),
        account_id: form.account_id || null,
        cheque_no: form.cheque_no,
        bank_name: form.direction === 'received' ? (form.bank_name || null) : null,
        bank_account_id: form.direction === 'issued' ? form.bank_account_id : null,
        cheque_date: form.cheque_date,
        date: form.date,
        amount: form.amount,
        notes: form.notes || null,
    });
    if (!result.ok) {
        error.value = result.error;
        return;
    }
    data.value = result.data;
    mode.value = '';
    notice.value = 'Cheque recorded.';
}

function startSettle(row, action) {
    mode.value = 'settle';
    error.value = '';
    notice.value = '';
    Object.assign(settle, {
        id: row.id, action, received: row.direction === 'received',
        label: `${row.cheque_no} · ${row.party_name || row.account} · ${figure(row.amount)}`,
        date: action === 'clear' && row.cheque_date > store.today ? row.cheque_date : store.today,
        bank_account_id: row.bank_account_id || bankAccounts.value[0]?.id || null,
    });
}

async function saveSettle() {
    error.value = '';
    const result = await post(`cheques/${settle.id}/${settle.action}`, {
        date: settle.date,
        bank_account_id: settle.action === 'clear' && settle.received ? settle.bank_account_id : null,
    });
    if (!result.ok) {
        error.value = result.error;
        return;
    }
    data.value = result.data;
    mode.value = '';
    notice.value = settle.action === 'clear' ? 'Cheque cleared.' : 'Cheque marked as returned unpaid.';
}

async function cancel(row) {
    if (!await confirmBox(`Cancel cheque ${row.cheque_no}? Its voucher will be voided.`)) {
        return;
    }
    error.value = '';
    const result = await post(`cheques/${row.id}/cancel`);
    if (!result.ok) {
        error.value = result.error;
        return;
    }
    data.value = result.data;
    notice.value = 'Cheque cancelled.';
}

const STATUS = { pending: 'Pending', cleared: 'Cleared', bounced: 'Returned unpaid', cancelled: 'Cancelled' };

onMounted(load);
</script>

<template>
    <div>
        <div class="acc-tiles">
            <div class="acc-tile">
                <span>Cheques in hand (not yet cleared)</span>
                <strong>{{ money(data.pending_received) }}</strong>
            </div>
            <div class="acc-tile">
                <span>Cheques issued (not yet cleared)</span>
                <strong>{{ money(data.pending_issued) }}</strong>
            </div>
        </div>

        <div v-if="store.can.post && !mode" class="acc-row acc-noprint" style="margin: 16px 0;">
            <button type="button" class="acc-btn acc-btn-primary" @click="start('received')">Cheque received</button>
            <button type="button" class="acc-btn" @click="start('issued')">Cheque issued</button>
        </div>

        <form v-if="mode === 'form'" class="acc-card" @submit.prevent="save">
            <div class="acc-head">
                <h2>{{ form.direction === 'received' ? 'Cheque received' : 'Cheque issued' }}</h2>
                <button type="button" class="acc-btn acc-btn-small" @click="mode = ''">Cancel</button>
            </div>
            <div class="acc-grid">
                <div class="acc-field">
                    <span>{{ form.direction === 'received' ? 'Received from' : 'Given to' }}</span>
                    <PartyPicker v-model="form.party" :types="form.direction === 'received' ? ['customer', 'supplier'] : ['supplier', 'customer']" />
                </div>
                <label class="acc-field">
                    <span>Or another account (loan, capital, expense...)</span>
                    <select v-model="form.account_id" class="acc-select">
                        <option :value="null">{{ form.direction === 'received' ? 'Customer balance (receivable)' : 'Supplier balance (payable)' }}</option>
                        <option v-for="entry in otherAccounts" :key="entry.id" :value="entry.id">{{ accountLabel(entry) }}</option>
                    </select>
                </label>
                <label v-if="!form.party" class="acc-field">
                    <span>Name on the cheque</span>
                    <input v-model="form.party_name" type="text" class="acc-input" maxlength="160">
                </label>
                <label class="acc-field">
                    <span>Cheque number</span>
                    <input v-model="form.cheque_no" type="text" class="acc-input" maxlength="60" required>
                </label>
                <label v-if="form.direction === 'received'" class="acc-field">
                    <span>Their bank</span>
                    <input v-model="form.bank_name" type="text" class="acc-input" maxlength="120">
                </label>
                <label v-else class="acc-field">
                    <span>Drawn on our bank account</span>
                    <select v-model="form.bank_account_id" class="acc-select" required>
                        <option v-for="entry in bankAccounts" :key="entry.id" :value="entry.id">{{ accountLabel(entry) }}</option>
                    </select>
                </label>
                <label class="acc-field">
                    <span>Date written on the cheque</span>
                    <input v-model="form.cheque_date" type="date" class="acc-input" required>
                </label>
                <label class="acc-field">
                    <span>{{ form.direction === 'received' ? 'Received on' : 'Given on' }}</span>
                    <input v-model="form.date" type="date" class="acc-input" required>
                </label>
                <label class="acc-field">
                    <span>Amount</span>
                    <input v-model="form.amount" type="number" min="0.01" step="0.01" class="acc-input acc-num" required>
                </label>
            </div>
            <label class="acc-field" style="margin-top: 12px;">
                <span>Notes</span>
                <input v-model="form.notes" type="text" class="acc-input" maxlength="255">
            </label>
            <p class="acc-small acc-muted" style="margin: 12px 0 0;">
                {{ form.direction === 'received'
                    ? 'The customer balance goes down now. The bank balance goes up when the cheque clears.'
                    : 'The supplier balance goes down now. The bank balance goes down when the cheque clears.' }}
            </p>
            <p v-if="error" class="acc-message acc-message-bad">{{ error }}</p>
            <button type="submit" class="acc-btn acc-btn-primary" style="margin-top: 16px;">Save cheque</button>
        </form>

        <form v-if="mode === 'settle'" class="acc-card" @submit.prevent="saveSettle">
            <div class="acc-head">
                <h2>{{ settle.action === 'clear' ? 'Cheque cleared' : 'Cheque returned unpaid' }}</h2>
                <button type="button" class="acc-btn acc-btn-small" @click="mode = ''">Cancel</button>
            </div>
            <p style="margin: 0 0 12px;">{{ settle.label }}</p>
            <div class="acc-grid">
                <label class="acc-field">
                    <span>{{ settle.action === 'clear' ? 'Cleared on' : 'Returned on' }}</span>
                    <input v-model="settle.date" type="date" class="acc-input" required>
                </label>
                <label v-if="settle.action === 'clear' && settle.received" class="acc-field">
                    <span>Paid into</span>
                    <select v-model="settle.bank_account_id" class="acc-select" required>
                        <option v-for="entry in bankAccounts" :key="entry.id" :value="entry.id">{{ accountLabel(entry) }}</option>
                    </select>
                </label>
            </div>
            <p v-if="error" class="acc-message acc-message-bad">{{ error }}</p>
            <button type="submit" class="acc-btn acc-btn-primary" style="margin-top: 16px;">
                {{ settle.action === 'clear' ? 'Post clearing' : 'Post return' }}
            </button>
        </form>

        <p v-if="notice" class="acc-message acc-message-ok">{{ notice }}</p>
        <p v-if="error && !mode" class="acc-message acc-message-bad">{{ error }}</p>

        <section class="acc-card acc-print">
            <div class="acc-head">
                <h2>Cheques</h2>
                <div class="acc-row acc-noprint">
                    <select v-model="filter" class="acc-select" aria-label="Status" style="width: 170px;">
                        <option value="">All</option>
                        <option v-for="(label, key) in STATUS" :key="key" :value="key">{{ label }}</option>
                    </select>
                    <button type="button" class="acc-btn acc-btn-small" @click="downloadTable(table, 'cheques')">Export CSV</button>
                </div>
            </div>
            <div class="acc-table-wrap">
                <table ref="table" class="acc-table">
                    <thead>
                        <tr>
                            <th>Cheque date</th>
                            <th>Number</th>
                            <th>Type</th>
                            <th>Party</th>
                            <th>Bank</th>
                            <th class="acc-num">Amount</th>
                            <th>Status</th>
                            <th class="acc-noprint" />
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="row in rows" :key="row.id">
                            <td style="white-space: nowrap;">{{ row.cheque_date }}</td>
                            <td>
                                <button v-if="row.voucher_id" type="button" class="acc-link" @click="store.openVoucher = row.voucher_id">{{ row.cheque_no }}</button>
                                <template v-else>{{ row.cheque_no }}</template>
                            </td>
                            <td>{{ row.direction === 'received' ? 'Received' : 'Issued' }}</td>
                            <td>{{ row.party_name || row.account }}</td>
                            <td>{{ row.direction === 'received' ? (row.bank_name || row.bank_account) : row.bank_account }}</td>
                            <td class="acc-num">{{ figure(row.amount) }}</td>
                            <td>
                                <span class="acc-badge" :class="{ 'acc-badge-void': ['bounced', 'cancelled'].includes(row.status) }">{{ STATUS[row.status] }}</span>
                                <span v-if="row.due" class="acc-badge">Due</span>
                                <template v-if="row.settled_on"> {{ row.settled_on }}</template>
                            </td>
                            <td class="acc-noprint">
                                <div v-if="row.status === 'pending' && store.can.post" class="acc-row" style="gap: 6px; flex-wrap: nowrap;">
                                    <button type="button" class="acc-btn acc-btn-small" @click="startSettle(row, 'clear')">Cleared</button>
                                    <button type="button" class="acc-btn acc-btn-small" @click="startSettle(row, 'bounce')">Returned</button>
                                    <button v-if="store.can.manage" type="button" class="acc-btn acc-btn-small" @click="cancel(row)">Cancel</button>
                                </div>
                            </td>
                        </tr>
                        <tr v-if="!rows.length">
                            <td colspan="8" class="acc-muted">No cheques here.</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </section>
    </div>
</template>
