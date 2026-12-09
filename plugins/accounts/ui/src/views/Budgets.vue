<script setup>
/**
 * Budgets and cost centres. A budget is a monthly figure per income or
 * expense account. A cost centre is a tag on voucher lines (a branch, a
 * department, a project) so income and expense can be read per centre.
 */
import { computed, onMounted, reactive, ref } from 'vue';
import { confirmBox, downloadTable, figure, get, post, promptBox, store } from '../store.js';

const emit = defineEmits(['report']);
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const error = ref('');
const notice = ref('');

// ----------------------------------------------------------- cost centres
const centre = reactive({ open: false, id: null, code: '', name: '', is_active: true });

function editCentre(entry = null) {
    error.value = '';
    notice.value = '';
    Object.assign(centre, entry ? { open: true, ...entry } : { open: true, id: null, code: '', name: '', is_active: true });
}

async function saveCentre() {
    const result = await post(centre.id ? `cost-centres/${centre.id}` : 'cost-centres', {
        code: centre.code, name: centre.name, is_active: centre.is_active,
    });
    if (!result.ok) {
        error.value = result.error;
        return;
    }
    store.costCentres = result.data.cost_centres;
    centre.open = false;
    notice.value = 'Cost centre saved.';
}

async function removeCentre(entry) {
    if (!await confirmBox(`Delete cost centre ${entry.code} ${entry.name}?`)) {
        return;
    }
    error.value = '';
    const result = await post(`cost-centres/${entry.id}/delete`);
    if (!result.ok) {
        error.value = result.error;
        return;
    }
    store.costCentres = result.data.cost_centres;
    notice.value = 'Cost centre deleted.';
}

// ---------------------------------------------------------------- budgets
const year = ref(Number(store.today.slice(0, 4)));
const rows = ref([]);
const saving = ref(false);
const table = ref(null);

async function load() {
    error.value = '';
    const result = await get('budgets', { year: year.value });
    if (result.ok) {
        rows.value = result.data.rows.map((row) => ({ ...row, months: row.months.map((value) => value || '') }));
    } else {
        error.value = result.error;
    }
}

const sum = (row) => row.months.reduce((total, value) => total + (Number(value) > 0 ? Number(value) : 0), 0);
const columnTotal = (index, type) => rows.value.filter((row) => row.type === type)
    .reduce((total, row) => total + (Number(row.months[index]) > 0 ? Number(row.months[index]) : 0), 0);
const groups = computed(() => [
    { type: 'income', label: 'Income', rows: rows.value.filter((row) => row.type === 'income') },
    { type: 'expense', label: 'Costs and expenses', rows: rows.value.filter((row) => row.type === 'expense') },
]);

/** Spread a yearly figure evenly over the twelve months. */
async function spread(row) {
    const answer = await promptBox(`Budget for the whole of ${year.value}: ${row.code} ${row.name}`, sum(row) || '');
    if (answer === null) {
        return;
    }
    const total = Number(answer);
    if (!Number.isFinite(total) || total < 0) {
        error.value = 'Enter a number.';
        return;
    }
    const each = Math.floor((total / 12) * 100) / 100;
    row.months = row.months.map((_, index) => (index === 11 ? Math.round((total - each * 11) * 100) / 100 : each) || '');
}

async function save() {
    saving.value = true;
    error.value = '';
    const result = await post('budgets', {
        year: year.value,
        rows: rows.value.map((row) => ({ account_id: row.account_id, months: row.months.map((value) => (Number(value) > 0 ? Number(value) : 0)) })),
    });
    saving.value = false;
    if (!result.ok) {
        error.value = result.error;
        return;
    }
    notice.value = `Budget for ${year.value} saved.`;
}

const compare = () => emit('report', { name: 'budget', params: { from: `${year.value}-01-01`, to: store.today.startsWith(String(year.value)) ? store.today : `${year.value}-12-31` } });
const centreReport = () => emit('report', { name: 'cost-centres', params: {} });

onMounted(load);
</script>

<template>
    <div>
        <p v-if="notice" class="acc-message acc-message-ok">{{ notice }}</p>
        <p v-if="error" class="acc-message acc-message-bad">{{ error }}</p>

        <section class="acc-card">
            <div class="acc-head">
                <div>
                    <h2>Cost centres</h2>
                    <div class="acc-muted acc-small">Branches, departments or projects. Pick one on a voucher line to see its own income and expense.</div>
                </div>
                <div class="acc-row">
                    <button type="button" class="acc-btn acc-btn-small" @click="centreReport">Cost centre report</button>
                    <button v-if="store.can.manage" type="button" class="acc-btn acc-btn-primary acc-btn-small" @click="editCentre()">New cost centre</button>
                </div>
            </div>
            <form v-if="centre.open" class="acc-row" style="margin-bottom: 12px;" @submit.prevent="saveCentre">
                <label class="acc-field" style="width: 130px;">
                    <span>Code</span>
                    <input v-model="centre.code" type="text" class="acc-input" maxlength="20" required>
                </label>
                <label class="acc-field" style="flex: 1; min-width: 200px;">
                    <span>Name</span>
                    <input v-model="centre.name" type="text" class="acc-input" maxlength="120" required>
                </label>
                <label v-if="centre.id" style="display: flex; gap: 8px; align-items: center;">
                    <input v-model="centre.is_active" type="checkbox">
                    <span>In use</span>
                </label>
                <button type="submit" class="acc-btn acc-btn-primary">Save</button>
                <button type="button" class="acc-btn" @click="centre.open = false">Cancel</button>
            </form>
            <div class="acc-table-wrap">
                <table class="acc-table">
                    <thead><tr><th style="width: 130px;">Code</th><th>Name</th><th /></tr></thead>
                    <tbody>
                        <tr v-for="entry in store.costCentres" :key="entry.id">
                            <td>{{ entry.code }}</td>
                            <td>{{ entry.name }} <span v-if="!entry.is_active" class="acc-badge acc-badge-void">Not in use</span></td>
                            <td>
                                <div v-if="store.can.manage" class="acc-row" style="gap: 6px; justify-content: flex-end;">
                                    <button type="button" class="acc-btn acc-btn-small" @click="editCentre(entry)">Edit</button>
                                    <button type="button" class="acc-btn acc-btn-small" @click="removeCentre(entry)">Delete</button>
                                </div>
                            </td>
                        </tr>
                        <tr v-if="!store.costCentres.length">
                            <td colspan="3" class="acc-muted">No cost centres yet. They are optional.</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </section>

        <section class="acc-card acc-print" style="margin-top: 16px;">
            <div class="acc-head">
                <div>
                    <h2>Budget {{ year }}</h2>
                    <div class="acc-muted acc-small">{{ store.organization }} · a figure per account per month</div>
                </div>
                <div class="acc-row acc-noprint">
                    <input v-model.number="year" type="number" min="2000" max="2100" class="acc-input" aria-label="Year" style="width: 110px;" @change="load">
                    <button type="button" class="acc-btn acc-btn-small" @click="compare">Budget against actual</button>
                    <button type="button" class="acc-btn acc-btn-small" @click="downloadTable(table, `budget-${year}`)">Export CSV</button>
                </div>
            </div>
            <div class="acc-table-wrap">
                <table ref="table" class="acc-table">
                    <thead>
                        <tr>
                            <th style="min-width: 220px;">Account</th>
                            <th v-for="name in MONTHS" :key="name" class="acc-num" style="min-width: 96px;">{{ name }}</th>
                            <th class="acc-num" style="min-width: 110px;">Year</th>
                            <th class="acc-noprint" />
                        </tr>
                    </thead>
                    <tbody>
                        <template v-for="group in groups" :key="group.type">
                            <tr class="acc-group"><td colspan="15">{{ group.label }}</td></tr>
                            <tr v-for="row in group.rows" :key="row.account_id">
                                <td>{{ row.code }} {{ row.name }}</td>
                                <td v-for="(name, index) in MONTHS" :key="name" class="acc-num">
                                    <input
                                        v-if="store.can.manage"
                                        v-model="row.months[index]"
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        class="acc-input acc-num"
                                        :aria-label="`${row.name} ${name}`"
                                    >
                                    <template v-else>{{ figure(row.months[index]) }}</template>
                                </td>
                                <td class="acc-num">{{ figure(sum(row)) }}</td>
                                <td class="acc-noprint">
                                    <button v-if="store.can.manage" type="button" class="acc-btn acc-btn-small" @click="spread(row)">Spread</button>
                                </td>
                            </tr>
                            <tr class="acc-total">
                                <td>Total {{ group.label.toLowerCase() }}</td>
                                <td v-for="(name, index) in MONTHS" :key="name" class="acc-num">{{ figure(columnTotal(index, group.type)) }}</td>
                                <td class="acc-num">{{ figure(group.rows.reduce((total, row) => total + sum(row), 0)) }}</td>
                                <td class="acc-noprint" />
                            </tr>
                        </template>
                    </tbody>
                </table>
            </div>
            <button v-if="store.can.manage" type="button" class="acc-btn acc-btn-primary acc-noprint" style="margin-top: 16px;" :disabled="saving" @click="save">
                {{ saving ? 'Saving...' : 'Save budget' }}
            </button>
        </section>
    </div>
</template>
