<script setup>
/** Fixed assets: buy, depreciate (straight line) and dispose. */
import { computed, onMounted, reactive, ref } from 'vue';
import { accountLabel, accountsOf, downloadTable, figure, get, money, post, store } from '../store.js';

const assets = ref([]);
const error = ref('');
const notice = ref('');
const mode = ref('');
const table = ref(null);

const assetAccounts = computed(() => accountsOf((a) => a.kind === 'fixed_asset'));
const payAccounts = computed(() => accountsOf((a) => ['cash', 'bank', 'payable'].includes(a.kind) || a.system_key === 'opening' || a.system_key === 'capital'));
const moneyAccounts = computed(() => accountsOf((a) => ['cash', 'bank'].includes(a.kind)));

const form = reactive({
    name: '', code: '', account_id: null, paid_from_account_id: null, purchased_on: store.today,
    cost: '', salvage: '', life_months: 60, notes: '',
});
const run = reactive({ through: store.today });
const disposal = reactive({ id: null, name: '', date: store.today, amount: '', account_id: null });

const totals = computed(() => assets.value.filter((a) => a.status === 'active').reduce(
    (sum, asset) => ({ cost: sum.cost + asset.cost, depreciated: sum.depreciated + asset.depreciated, book: sum.book + asset.book_value }),
    { cost: 0, depreciated: 0, book: 0 },
));

async function load() {
    const result = await get('assets');
    if (result.ok) {
        assets.value = result.data;
    } else {
        error.value = result.error;
    }
}

function open(name) {
    mode.value = name;
    error.value = '';
    notice.value = '';
    if (name === 'new') {
        Object.assign(form, {
            name: '', code: '', account_id: assetAccounts.value[0]?.id ?? null,
            paid_from_account_id: payAccounts.value[0]?.id ?? null, purchased_on: store.today,
            cost: '', salvage: '', life_months: 60, notes: '',
        });
    }
}

async function save() {
    const result = await post('assets', { ...form, salvage: form.salvage || 0, code: form.code || null, notes: form.notes || null });
    if (!result.ok) {
        error.value = result.error;
        return;
    }
    assets.value = result.data.assets;
    mode.value = '';
    notice.value = 'Asset recorded and its voucher posted.';
}

async function depreciate() {
    const result = await post('depreciation', { through: run.through });
    if (!result.ok) {
        error.value = result.error;
        return;
    }
    assets.value = result.data.assets_list;
    mode.value = '';
    notice.value = result.data.posted
        ? `Depreciation of ${money(result.data.amount)} posted for ${result.data.assets} asset(s).`
        : 'Nothing to depreciate up to that date.';
}

function startDispose(asset) {
    open('dispose');
    Object.assign(disposal, { id: asset.id, name: asset.name, date: store.today, amount: '', account_id: moneyAccounts.value[0]?.id ?? null });
}

async function dispose() {
    const result = await post(`assets/${disposal.id}/dispose`, {
        date: disposal.date, amount: disposal.amount || 0, account_id: disposal.account_id,
    });
    if (!result.ok) {
        error.value = result.error;
        return;
    }
    assets.value = result.data.assets;
    mode.value = '';
    notice.value = 'Asset disposed and its voucher posted.';
}

onMounted(load);
</script>

<template>
    <div>
        <div v-if="store.can.post && !mode" class="acc-row acc-noprint" style="margin-bottom: 16px;">
            <button type="button" class="acc-btn acc-btn-primary" @click="open('new')">New asset</button>
            <button type="button" class="acc-btn" @click="open('depreciate')">Run depreciation</button>
        </div>

        <form v-if="mode === 'new'" class="acc-card" @submit.prevent="save">
            <div class="acc-head">
                <h2>New asset</h2>
                <button type="button" class="acc-btn acc-btn-small" @click="mode = ''">Cancel</button>
            </div>
            <div class="acc-grid">
                <label class="acc-field">
                    <span>Name</span>
                    <input v-model="form.name" type="text" class="acc-input" maxlength="160" required>
                </label>
                <label class="acc-field">
                    <span>Tag or serial number</span>
                    <input v-model="form.code" type="text" class="acc-input" maxlength="40">
                </label>
                <label class="acc-field">
                    <span>Asset account</span>
                    <select v-model="form.account_id" class="acc-select" required>
                        <option v-for="entry in assetAccounts" :key="entry.id" :value="entry.id">{{ accountLabel(entry) }}</option>
                    </select>
                </label>
                <label class="acc-field">
                    <span>Paid from</span>
                    <select v-model="form.paid_from_account_id" class="acc-select" required>
                        <option v-for="entry in payAccounts" :key="entry.id" :value="entry.id">{{ accountLabel(entry) }}</option>
                    </select>
                </label>
                <label class="acc-field">
                    <span>Bought on</span>
                    <input v-model="form.purchased_on" type="date" class="acc-input" required>
                </label>
                <label class="acc-field">
                    <span>Cost</span>
                    <input v-model="form.cost" type="number" min="0.01" step="0.01" class="acc-input acc-num" required>
                </label>
                <label class="acc-field">
                    <span>Resale value at end of life</span>
                    <input v-model="form.salvage" type="number" min="0" step="0.01" class="acc-input acc-num">
                </label>
                <label class="acc-field">
                    <span>Useful life (months)</span>
                    <input v-model.number="form.life_months" type="number" min="1" max="1200" class="acc-input acc-num" required>
                </label>
            </div>
            <label class="acc-field" style="margin-top: 12px;">
                <span>Notes</span>
                <input v-model="form.notes" type="text" class="acc-input" maxlength="255">
            </label>
            <p class="acc-small acc-muted" style="margin: 12px 0 0;">
                For an asset you already owned before using Accounts, choose Opening balance equity under "Paid from".
            </p>
            <p v-if="error" class="acc-message acc-message-bad">{{ error }}</p>
            <button type="submit" class="acc-btn acc-btn-primary" style="margin-top: 16px;">Save asset</button>
        </form>

        <form v-if="mode === 'depreciate'" class="acc-card" @submit.prevent="depreciate">
            <div class="acc-head">
                <h2>Run depreciation</h2>
                <button type="button" class="acc-btn acc-btn-small" @click="mode = ''">Cancel</button>
            </div>
            <p class="acc-muted" style="margin: 0 0 12px;">
                Posts one voucher for every full month each active asset has been owned and not yet depreciated,
                spread evenly over its useful life.
            </p>
            <div class="acc-row">
                <label class="acc-field" style="width: 180px;">
                    <span>Up to</span>
                    <input v-model="run.through" type="date" class="acc-input" required>
                </label>
                <button type="submit" class="acc-btn acc-btn-primary">Post depreciation</button>
            </div>
            <p v-if="error" class="acc-message acc-message-bad">{{ error }}</p>
        </form>

        <form v-if="mode === 'dispose'" class="acc-card" @submit.prevent="dispose">
            <div class="acc-head">
                <h2>Dispose of {{ disposal.name }}</h2>
                <button type="button" class="acc-btn acc-btn-small" @click="mode = ''">Cancel</button>
            </div>
            <div class="acc-grid">
                <label class="acc-field">
                    <span>Date</span>
                    <input v-model="disposal.date" type="date" class="acc-input" required>
                </label>
                <label class="acc-field">
                    <span>Sold for (0 if scrapped)</span>
                    <input v-model="disposal.amount" type="number" min="0" step="0.01" class="acc-input acc-num">
                </label>
                <label class="acc-field">
                    <span>Money received in</span>
                    <select v-model="disposal.account_id" class="acc-select">
                        <option v-for="entry in moneyAccounts" :key="entry.id" :value="entry.id">{{ accountLabel(entry) }}</option>
                    </select>
                </label>
            </div>
            <p v-if="error" class="acc-message acc-message-bad">{{ error }}</p>
            <button type="submit" class="acc-btn acc-btn-danger" style="margin-top: 16px;">Dispose of asset</button>
        </form>

        <p v-if="notice" class="acc-message acc-message-ok">{{ notice }}</p>
        <p v-if="error && !mode" class="acc-message acc-message-bad">{{ error }}</p>

        <section class="acc-card">
            <div class="acc-head">
                <h2>Asset register</h2>
                <button type="button" class="acc-btn acc-btn-small acc-noprint" @click="downloadTable(table, 'assets')">Export CSV</button>
            </div>
            <div class="acc-table-wrap">
                <table ref="table" class="acc-table">
                    <thead>
                        <tr>
                            <th>Asset</th>
                            <th>Account</th>
                            <th>Bought</th>
                            <th class="acc-num">Life</th>
                            <th class="acc-num">Cost</th>
                            <th class="acc-num">Depreciated</th>
                            <th class="acc-num">Book value</th>
                            <th>Status</th>
                            <th class="acc-noprint" />
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="asset in assets" :key="asset.id">
                            <td>
                                {{ asset.name }}
                                <span v-if="asset.code" class="acc-muted acc-small">({{ asset.code }})</span>
                            </td>
                            <td>{{ asset.account }}</td>
                            <td style="white-space: nowrap;">{{ asset.purchased_on }}</td>
                            <td class="acc-num">{{ asset.life_months }} mo</td>
                            <td class="acc-num">{{ figure(asset.cost) }}</td>
                            <td class="acc-num">{{ figure(asset.depreciated) }}</td>
                            <td class="acc-num">{{ asset.status === 'active' ? figure(asset.book_value) : '' }}</td>
                            <td>
                                <span class="acc-badge" :class="{ 'acc-badge-void': asset.status !== 'active' }">
                                    {{ asset.status === 'active' ? 'In use' : `Disposed ${asset.disposed_on}` }}
                                </span>
                            </td>
                            <td class="acc-noprint">
                                <button
                                    v-if="store.can.post && asset.status === 'active'"
                                    type="button"
                                    class="acc-btn acc-btn-small"
                                    @click="startDispose(asset)"
                                >
                                    Dispose
                                </button>
                            </td>
                        </tr>
                        <tr v-if="!assets.length">
                            <td colspan="9" class="acc-muted">No assets recorded yet.</td>
                        </tr>
                    </tbody>
                    <tfoot v-if="assets.length">
                        <tr>
                            <td colspan="4">In use</td>
                            <td class="acc-num">{{ figure(totals.cost) }}</td>
                            <td class="acc-num">{{ figure(totals.depreciated) }}</td>
                            <td class="acc-num">{{ figure(totals.book) }}</td>
                            <td colspan="2" />
                        </tr>
                    </tfoot>
                </table>
            </div>
        </section>
    </div>
</template>
