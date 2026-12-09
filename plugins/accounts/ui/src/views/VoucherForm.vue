<script setup>
/**
 * Entry form for a hand-made voucher.
 *
 * Payments, receipts and expenses ask for one cash or bank account and a
 * list of amounts; the form writes the balancing line itself. A journal (or
 * opening balance) takes free debit and credit lines.
 */
import { computed, reactive, ref, watch } from 'vue';
import { accountLabel, accountsOf, figure, post, store, typeLabel } from '../store.js';
import PartyPicker from './PartyPicker.vue';

const props = defineProps({
    type: { type: String, required: true },
});
const emit = defineEmits(['saved', 'cancel']);

const PARTY_KINDS = { receivable: ['customer'], payable: ['supplier'], advance: ['employee'] };
// Shortcuts: a payment to a supplier or a receipt from a customer on account.
// They are saved as an ordinary cash or bank voucher.
const SHORTCUTS = {
    supplier_payment: { label: 'Supplier payment', key: 'payable', paying: true },
    customer_receipt: { label: 'Customer receipt', key: 'receivable', paying: false },
};

const free = computed(() => props.type === 'journal' || props.type === 'opening');
const shortcut = computed(() => SHORTCUTS[props.type] || null);
const paying = computed(() => (shortcut.value ? shortcut.value.paying : ['cash_payment', 'bank_payment', 'expense'].includes(props.type)));
const heading = computed(() => (shortcut.value ? shortcut.value.label : typeLabel(props.type)).toLowerCase());
const moneyKinds = computed(() => {
    if (props.type.startsWith('cash_')) {
        return ['cash'];
    }
    return props.type.startsWith('bank_') ? ['bank'] : ['cash', 'bank'];
});

const moneyAccounts = computed(() => accountsOf((account) => moneyKinds.value.includes(account.kind)));
const lineAccounts = computed(() => accountsOf((account) => {
    if (props.type === 'expense') {
        return account.type === 'expense';
    }
    return free.value || account.id !== form.moneyAccountId;
}));

const blank = () => ({ account_id: null, party: null, amount: '', debit: '', credit: '', memo: '', cost_centre_id: null });
const centres = computed(() => store.costCentres.filter((entry) => entry.is_active));

const form = reactive({
    date: store.today,
    narration: '',
    reference: '',
    payee: '',
    currency: '',
    rate: '',
    moneyAccountId: null,
    lines: [blank(), blank()],
});
const error = ref('');
const saving = ref(false);

function reset() {
    form.date = store.today;
    form.narration = '';
    form.reference = '';
    form.payee = '';
    form.currency = '';
    form.rate = '';
    form.moneyAccountId = moneyAccounts.value[0]?.id ?? null;
    form.lines = free.value ? [blank(), blank()] : [blank()];
    if (shortcut.value) {
        form.lines[0].account_id = store.accounts.find((entry) => entry.system_key === shortcut.value.key)?.id ?? null;
    }
    error.value = '';
}

watch(() => props.type, reset, { immediate: true });

const account = (id) => store.accounts.find((entry) => entry.id === id);
const partyTypes = (line) => PARTY_KINDS[account(line.account_id)?.kind] || null;

function accountChanged(line) {
    const types = partyTypes(line);
    if (!types || (line.party && !types.includes(line.party.type))) {
        line.party = null;
    }
}

const number = (value) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed * 100) / 100 : 0;
};

const totals = computed(() => {
    if (free.value) {
        const debit = form.lines.reduce((sum, line) => sum + number(line.debit), 0);
        const credit = form.lines.reduce((sum, line) => sum + number(line.credit), 0);
        return { debit, credit, difference: Math.round((debit - credit) * 100) / 100 };
    }
    const amount = form.lines.reduce((sum, line) => sum + number(line.amount), 0);
    return { debit: amount, credit: amount, difference: 0 };
});

// A currency other than the organization's own: amounts are typed in it and
// kept in the books at the rate given.
const foreign = computed(() => {
    const code = form.currency.trim().toUpperCase();
    return code.length === 3 && code !== String(store.currency).toUpperCase() ? code : '';
});

function addLine() {
    form.lines.push(blank());
}

function removeLine(index) {
    form.lines.splice(index, 1);
    if (!form.lines.length) {
        form.lines.push(blank());
    }
}

function buildLines() {
    const lines = [];
    form.lines.forEach((line) => {
        const debit = free.value ? number(line.debit) : (paying.value ? number(line.amount) : 0);
        const credit = free.value ? number(line.credit) : (paying.value ? 0 : number(line.amount));
        if (!line.account_id || (!debit && !credit)) {
            return;
        }
        lines.push({
            account_id: line.account_id,
            debit,
            credit,
            party_type: line.party?.type || null,
            party_id: line.party?.id || null,
            memo: line.memo || null,
            cost_centre_id: line.cost_centre_id || null,
        });
    });
    if (!free.value && lines.length) {
        const total = totals.value.debit;
        lines.push({
            account_id: form.moneyAccountId,
            debit: paying.value ? 0 : total,
            credit: paying.value ? total : 0,
            party_type: null,
            party_id: null,
            memo: null,
        });
    }
    return lines;
}

async function save() {
    error.value = '';
    if (!free.value && !form.moneyAccountId) {
        error.value = 'Choose the cash or bank account.';
        return;
    }
    const lines = buildLines();
    if (lines.length < 2) {
        error.value = 'Add at least one line with an account and an amount.';
        return;
    }
    if (free.value && totals.value.difference !== 0) {
        error.value = 'Debits and credits must be equal.';
        return;
    }
    if (foreign.value && !(Number(form.rate) > 0)) {
        error.value = `Enter how many ${store.currency} one ${foreign.value} is worth.`;
        return;
    }
    saving.value = true;
    let type = props.type;
    if (shortcut.value) {
        const bank = account(form.moneyAccountId)?.kind === 'bank';
        type = `${bank ? 'bank' : 'cash'}_${paying.value ? 'payment' : 'receipt'}`;
    }
    const result = await post('vouchers', {
        type,
        date: form.date,
        narration: form.narration || null,
        reference: form.reference || null,
        payee: form.payee || null,
        currency: foreign.value || null,
        rate: foreign.value ? Number(form.rate) : null,
        lines,
    });
    saving.value = false;
    if (!result.ok) {
        error.value = result.error;
        return;
    }
    reset();
    emit('saved', result.data.voucher);
}
</script>

<template>
    <form class="acc-card" @submit.prevent="save">
        <div class="acc-head">
            <h2>New {{ heading }}</h2>
            <button type="button" class="acc-btn acc-btn-small" @click="emit('cancel')">Cancel</button>
        </div>

        <div class="acc-grid">
            <label class="acc-field">
                <span>Date</span>
                <input v-model="form.date" type="date" class="acc-input" required>
            </label>
            <label v-if="!free" class="acc-field">
                <span>{{ paying ? 'Paid from' : 'Received in' }}</span>
                <select v-model="form.moneyAccountId" class="acc-select" required>
                    <option v-for="entry in moneyAccounts" :key="entry.id" :value="entry.id">
                        {{ accountLabel(entry) }}
                    </option>
                </select>
            </label>
            <label v-if="!free" class="acc-field">
                <span>{{ paying ? 'Paid to' : 'Received from' }}</span>
                <input v-model="form.payee" type="text" class="acc-input" maxlength="160">
            </label>
            <label class="acc-field">
                <span>Reference (cheque, bill or slip number)</span>
                <input v-model="form.reference" type="text" class="acc-input" maxlength="120">
            </label>
            <label class="acc-field">
                <span>Currency (leave empty for {{ store.currency }})</span>
                <input v-model="form.currency" type="text" class="acc-input" maxlength="3" placeholder="USD" style="text-transform: uppercase;">
            </label>
            <label v-if="foreign" class="acc-field">
                <span>{{ store.currency }} for one {{ foreign }}</span>
                <input v-model="form.rate" type="number" min="0" step="0.000001" class="acc-input acc-num" required>
            </label>
        </div>

        <div class="acc-table-wrap" style="margin-top: 16px;">
            <table class="acc-table">
                <thead>
                    <tr>
                        <th style="min-width: 220px;">{{ type === 'expense' ? 'Expense head' : 'Account' }}</th>
                        <th style="min-width: 220px;">Party</th>
                        <th style="min-width: 160px;">Note</th>
                        <th v-if="centres.length" style="min-width: 160px;">Cost centre</th>
                        <template v-if="free">
                            <th class="acc-num" style="width: 130px;">Debit</th>
                            <th class="acc-num" style="width: 130px;">Credit</th>
                        </template>
                        <th v-else class="acc-num" style="width: 150px;">Amount</th>
                        <th style="width: 40px;" />
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="(line, index) in form.lines" :key="index">
                        <td>
                            <select
                                v-model="line.account_id"
                                class="acc-select"
                                aria-label="Account"
                                @change="accountChanged(line)"
                            >
                                <option :value="null">Choose...</option>
                                <option v-for="entry in lineAccounts" :key="entry.id" :value="entry.id">
                                    {{ accountLabel(entry) }}
                                </option>
                            </select>
                        </td>
                        <td>
                            <PartyPicker v-if="partyTypes(line)" v-model="line.party" :types="partyTypes(line)" />
                        </td>
                        <td>
                            <input v-model="line.memo" type="text" class="acc-input" maxlength="255" aria-label="Note">
                        </td>
                        <td v-if="centres.length">
                            <select v-model="line.cost_centre_id" class="acc-select" aria-label="Cost centre">
                                <option :value="null">None</option>
                                <option v-for="entry in centres" :key="entry.id" :value="entry.id">{{ entry.code }} {{ entry.name }}</option>
                            </select>
                        </td>
                        <template v-if="free">
                            <td>
                                <input
                                    v-model="line.debit"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    class="acc-input acc-num"
                                    aria-label="Debit"
                                    @input="line.debit && (line.credit = '')"
                                >
                            </td>
                            <td>
                                <input
                                    v-model="line.credit"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    class="acc-input acc-num"
                                    aria-label="Credit"
                                    @input="line.credit && (line.debit = '')"
                                >
                            </td>
                        </template>
                        <td v-else>
                            <input
                                v-model="line.amount"
                                type="number"
                                min="0"
                                step="0.01"
                                class="acc-input acc-num"
                                aria-label="Amount"
                            >
                        </td>
                        <td>
                            <button
                                type="button"
                                class="acc-btn acc-btn-small"
                                aria-label="Remove line"
                                @click="removeLine(index)"
                            >
                                &times;
                            </button>
                        </td>
                    </tr>
                </tbody>
                <tfoot>
                    <tr>
                        <td :colspan="centres.length ? 4 : 3">
                            <button type="button" class="acc-btn acc-btn-small" @click="addLine">Add line</button>
                        </td>
                        <template v-if="free">
                            <td class="acc-num">{{ figure(totals.debit) || '0.00' }}</td>
                            <td class="acc-num">{{ figure(totals.credit) || '0.00' }}</td>
                        </template>
                        <td v-else class="acc-num">{{ figure(totals.debit) || '0.00' }}</td>
                        <td />
                    </tr>
                </tfoot>
            </table>
        </div>

        <p v-if="free && totals.difference !== 0" class="acc-small acc-neg">
            Out of balance by {{ figure(Math.abs(totals.difference)) }}
        </p>

        <p v-if="foreign && Number(form.rate) > 0" class="acc-small acc-muted">
            Amounts are in {{ foreign }}. In the books: {{ figure(totals.debit * Number(form.rate)) || '0.00' }} {{ store.currency }}.
        </p>

        <label class="acc-field" style="margin-top: 12px;">
            <span>Narration</span>
            <input v-model="form.narration" type="text" class="acc-input" maxlength="1000">
        </label>

        <p v-if="error" class="acc-message acc-message-bad">{{ error }}</p>

        <div class="acc-row" style="margin-top: 16px;">
            <button type="submit" class="acc-btn acc-btn-primary" :disabled="saving">
                {{ saving ? 'Saving...' : 'Post voucher' }}
            </button>
        </div>
    </form>
</template>
