<script setup>
/** Chart of accounts, including cash and bank accounts with their details. */
import { computed, reactive, ref } from 'vue';
import { confirmBox, downloadTable, figure, loadBoot, post, store } from '../store.js';

const emit = defineEmits(['report']);

const TYPES = [
    { name: 'asset', label: 'Assets' },
    { name: 'liability', label: 'Liabilities' },
    { name: 'equity', label: 'Owner equity' },
    { name: 'income', label: 'Income' },
    { name: 'expense', label: 'Expenses' },
];
const KINDS = {
    asset: [['', 'Ordinary asset'], ['cash', 'Cash'], ['bank', 'Bank account'], ['fixed_asset', 'Fixed asset']],
    expense: [['', 'Ordinary expense'], ['cogs', 'Cost of goods sold']],
};

const editing = ref(null);
const error = ref('');
const notice = ref('');
const table = ref(null);
const form = reactive({
    id: null, code: '', name: '', type: 'expense', kind: '', bank_name: '', account_number: '', branch: '',
    notes: '', is_active: true, system: false,
});

const groups = computed(() => TYPES.map((type) => ({
    ...type,
    accounts: store.accounts.filter((account) => account.type === type.name),
})));

// Liabilities, equity and income normally carry a credit balance.
const shown = (account) => (['liability', 'equity', 'income'].includes(account.type) ? -account.balance : account.balance);

function start(account = null) {
    error.value = '';
    notice.value = '';
    Object.assign(form, account
        ? { ...account, kind: account.kind || '', bank_name: account.bank_name || '', account_number: account.account_number || '', branch: account.branch || '', notes: account.notes || '' }
        : { id: null, code: '', name: '', type: 'expense', kind: '', bank_name: '', account_number: '', branch: '', notes: '', is_active: true, system: false });
    editing.value = account ? account.id : 'new';
}

function startBank() {
    start();
    const used = store.accounts.map((account) => Number(account.code)).filter((code) => code >= 1010 && code < 1100);
    form.type = 'asset';
    form.kind = 'bank';
    form.code = String(used.length ? Math.max(...used) + 1 : 1010);
}

async function save() {
    const path = form.id ? `accounts/${form.id}` : 'accounts';
    const result = await post(path, {
        code: form.code, name: form.name, type: form.type, kind: form.kind || null,
        bank_name: form.bank_name || null, account_number: form.account_number || null,
        branch: form.branch || null, notes: form.notes || null, is_active: form.is_active,
    });
    if (!result.ok) {
        error.value = result.error;
        return;
    }
    store.accounts = result.data.accounts;
    editing.value = null;
    notice.value = 'Saved.';
}

async function remove() {
    if (!await confirmBox(`Delete account ${form.code} ${form.name}?`)) {
        return;
    }
    const result = await post(`accounts/${form.id}/delete`);
    if (!result.ok) {
        error.value = result.error;
        return;
    }
    store.accounts = result.data.accounts;
    editing.value = null;
    notice.value = 'Deleted.';
}

const ledger = (account) => emit('report', { name: 'ledger', params: { account_id: account.id } });

loadBoot();
</script>

<template>
    <div>
        <div v-if="store.can.manage && !editing" class="acc-row acc-noprint" style="margin-bottom: 16px;">
            <button type="button" class="acc-btn acc-btn-primary" @click="start()">New account</button>
            <button type="button" class="acc-btn" @click="startBank">New bank account</button>
        </div>

        <form v-if="editing" class="acc-card" @submit.prevent="save">
            <div class="acc-head">
                <h2>{{ form.id ? 'Edit account' : 'New account' }}</h2>
                <button type="button" class="acc-btn acc-btn-small" @click="editing = null">Cancel</button>
            </div>
            <div class="acc-grid">
                <label class="acc-field">
                    <span>Code</span>
                    <input v-model="form.code" type="text" class="acc-input" maxlength="20" required>
                </label>
                <label class="acc-field">
                    <span>Name</span>
                    <input v-model="form.name" type="text" class="acc-input" maxlength="120" required>
                </label>
                <label class="acc-field">
                    <span>Type</span>
                    <select v-model="form.type" class="acc-select" :disabled="form.system" @change="form.kind = ''">
                        <option v-for="type in TYPES" :key="type.name" :value="type.name">{{ type.label }}</option>
                    </select>
                </label>
                <label v-if="KINDS[form.type] && !form.system" class="acc-field">
                    <span>Used as</span>
                    <select v-model="form.kind" class="acc-select">
                        <option v-for="[value, label] in KINDS[form.type]" :key="value" :value="value">{{ label }}</option>
                    </select>
                </label>
            </div>
            <div v-if="form.kind === 'bank'" class="acc-grid" style="margin-top: 12px;">
                <label class="acc-field">
                    <span>Bank name</span>
                    <input v-model="form.bank_name" type="text" class="acc-input" maxlength="120">
                </label>
                <label class="acc-field">
                    <span>Account number or IBAN</span>
                    <input v-model="form.account_number" type="text" class="acc-input" maxlength="60">
                </label>
                <label class="acc-field">
                    <span>Branch</span>
                    <input v-model="form.branch" type="text" class="acc-input" maxlength="120">
                </label>
            </div>
            <label class="acc-field" style="margin-top: 12px;">
                <span>Notes</span>
                <input v-model="form.notes" type="text" class="acc-input" maxlength="255">
            </label>
            <label v-if="form.id && !form.system" style="display: flex; gap: 8px; align-items: center; margin-top: 12px;">
                <input v-model="form.is_active" type="checkbox">
                <span>Active (can be used on new vouchers)</span>
            </label>
            <p v-if="form.system" class="acc-small acc-muted" style="margin: 12px 0 0;">
                Automatic postings use this account, so its type cannot change and it cannot be deleted.
            </p>
            <p v-if="error" class="acc-message acc-message-bad">{{ error }}</p>
            <div class="acc-row" style="margin-top: 16px;">
                <button type="submit" class="acc-btn acc-btn-primary">Save</button>
                <button v-if="form.id && !form.system" type="button" class="acc-btn acc-btn-danger" @click="remove">
                    Delete
                </button>
            </div>
        </form>

        <p v-if="notice" class="acc-message acc-message-ok">{{ notice }}</p>

        <section class="acc-card">
            <div class="acc-head">
                <h2>Chart of accounts</h2>
                <button type="button" class="acc-btn acc-btn-small acc-noprint" @click="downloadTable(table, 'chart-of-accounts')">
                    Export CSV
                </button>
            </div>
            <div class="acc-table-wrap">
                <table ref="table" class="acc-table">
                    <thead>
                        <tr>
                            <th>Code</th>
                            <th>Account</th>
                            <th>Details</th>
                            <th class="acc-num">Balance</th>
                            <th class="acc-noprint" />
                        </tr>
                    </thead>
                    <tbody>
                        <template v-for="group in groups" :key="group.name">
                            <tr class="acc-group">
                                <td colspan="5">{{ group.label }}</td>
                            </tr>
                            <tr v-for="account in group.accounts" :key="account.id">
                                <td>{{ account.code }}</td>
                                <td>
                                    <button type="button" class="acc-link" @click="ledger(account)">{{ account.name }}</button>
                                    <span v-if="!account.is_active" class="acc-badge acc-badge-void">Inactive</span>
                                </td>
                                <td class="acc-muted">
                                    {{ [account.bank_name, account.account_number, account.branch, account.notes].filter(Boolean).join(' · ') }}
                                </td>
                                <td class="acc-num" :class="{ 'acc-neg': shown(account) < 0 }">
                                    {{ figure(shown(account)) || '0.00' }}
                                </td>
                                <td class="acc-noprint">
                                    <button
                                        v-if="store.can.manage"
                                        type="button"
                                        class="acc-btn acc-btn-small"
                                        @click="start(account)"
                                    >
                                        Edit
                                    </button>
                                </td>
                            </tr>
                        </template>
                    </tbody>
                </table>
            </div>
        </section>
    </div>
</template>
