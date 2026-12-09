<script setup>
/** Goods sent back to a supplier: takes stock out and reduces what is owed. */
import { computed, onMounted, reactive, ref } from 'vue';
import { confirmBox, downloadTable, figure, get, post, store } from '../store.js';
import PartyPicker from './PartyPicker.vue';

const returns = ref([]);
const error = ref('');
const notice = ref('');
const creating = ref(false);
const saving = ref(false);
const table = ref(null);

const form = reactive({ supplier: null, date: store.today, notes: '', items: [] });
const search = reactive({ term: '', options: [], open: false });
let timer = null;

const allowed = computed(() => store.can.post && store.can.stock);
const total = computed(() => form.items.reduce((sum, item) => sum + Number(item.quantity || 0) * Number(item.unit_cost || 0), 0));

async function load() {
    const result = await get('purchase-returns');
    if (result.ok) {
        returns.value = result.data;
    } else {
        error.value = result.error;
    }
}

function start() {
    Object.assign(form, { supplier: null, date: store.today, notes: '', items: [] });
    Object.assign(search, { term: '', options: [], open: false });
    error.value = '';
    notice.value = '';
    creating.value = true;
}

function typed() {
    clearTimeout(timer);
    timer = setTimeout(async () => {
        if (!search.term.trim()) {
            search.options = [];
            return;
        }
        const result = await get('products', { q: search.term });
        search.options = result.ok ? result.data : [];
        search.open = true;
    }, 250);
}

function add(option) {
    const existing = form.items.find((item) => item.product_id === option.product_id && item.variant_id === option.variant_id);
    if (existing) {
        existing.quantity = Number(existing.quantity) + 1;
    } else {
        form.items.push({ ...option, quantity: 1, unit_cost: option.cost });
    }
    Object.assign(search, { term: '', options: [], open: false });
}

async function save() {
    error.value = '';
    if (!form.supplier) {
        error.value = 'Choose the supplier.';
        return;
    }
    if (!form.items.length) {
        error.value = 'Add at least one item.';
        return;
    }
    saving.value = true;
    const result = await post('purchase-returns', {
        supplier_id: form.supplier.id,
        date: form.date,
        notes: form.notes || null,
        items: form.items.map((item) => ({
            product_id: item.product_id, variant_id: item.variant_id,
            quantity: Number(item.quantity), unit_cost: Number(item.unit_cost),
        })),
    });
    saving.value = false;
    if (!result.ok) {
        error.value = result.error;
        return;
    }
    returns.value = result.data.returns;
    creating.value = false;
    notice.value = 'Purchase return posted. Stock is reduced and the supplier balance is lower.';
}

async function cancel(entry) {
    if (!await confirmBox(`Cancel ${entry.number}? The stock goes back in and the voucher is voided.`)) {
        return;
    }
    const result = await post(`purchase-returns/${entry.id}/void`);
    if (!result.ok) {
        error.value = result.error;
        return;
    }
    returns.value = result.data.returns;
    notice.value = `${entry.number} cancelled.`;
}

onMounted(load);
</script>

<template>
    <div>
        <div v-if="allowed && !creating" class="acc-row acc-noprint" style="margin-bottom: 16px;">
            <button type="button" class="acc-btn acc-btn-primary" @click="start">New purchase return</button>
        </div>
        <p v-if="store.can.post && !store.can.stock" class="acc-message acc-message-bad">
            A purchase return takes stock out, so it also needs the "manage stock" permission.
        </p>

        <form v-if="creating" class="acc-card" @submit.prevent="save">
            <div class="acc-head">
                <h2>New purchase return</h2>
                <button type="button" class="acc-btn acc-btn-small" @click="creating = false">Cancel</button>
            </div>
            <div class="acc-grid">
                <label class="acc-field">
                    <span>Supplier</span>
                    <PartyPicker v-model="form.supplier" :types="['supplier']" placeholder="Search suppliers" />
                </label>
                <label class="acc-field">
                    <span>Date</span>
                    <input v-model="form.date" type="date" class="acc-input" required>
                </label>
                <label class="acc-field">
                    <span>Reason or note</span>
                    <input v-model="form.notes" type="text" class="acc-input" maxlength="255">
                </label>
            </div>

            <div class="acc-field acc-picker" style="margin-top: 16px;">
                <span>Add an item</span>
                <input
                    v-model="search.term"
                    type="search"
                    class="acc-input"
                    placeholder="Product name, SKU or barcode"
                    autocomplete="off"
                    @input="typed"
                    @keydown.enter.prevent="search.options.length === 1 && add(search.options[0])"
                >
                <ul v-if="search.open && search.options.length" class="acc-picker-list">
                    <li v-for="option in search.options" :key="`${option.product_id}-${option.variant_id}`">
                        <button type="button" @click="add(option)">
                            {{ option.name }} <span class="acc-muted">{{ option.sku }} · in stock {{ option.stock }}</span>
                        </button>
                    </li>
                </ul>
            </div>

            <div class="acc-table-wrap" style="margin-top: 12px;">
                <table class="acc-table">
                    <thead>
                        <tr>
                            <th>Item</th>
                            <th class="acc-num">In stock</th>
                            <th class="acc-num" style="width: 110px;">Quantity</th>
                            <th class="acc-num" style="width: 140px;">Unit cost</th>
                            <th class="acc-num">Total</th>
                            <th style="width: 40px;" />
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="(item, index) in form.items" :key="`${item.product_id}-${item.variant_id}`">
                            <td>{{ item.name }} <span class="acc-muted">{{ item.sku }}</span></td>
                            <td class="acc-num">{{ item.stock }}</td>
                            <td>
                                <input v-model="item.quantity" type="number" min="1" step="1" class="acc-input acc-num" aria-label="Quantity">
                            </td>
                            <td>
                                <input v-model="item.unit_cost" type="number" min="0" step="0.01" class="acc-input acc-num" aria-label="Unit cost">
                            </td>
                            <td class="acc-num">{{ figure(Number(item.quantity || 0) * Number(item.unit_cost || 0)) }}</td>
                            <td>
                                <button type="button" class="acc-btn acc-btn-small" aria-label="Remove item" @click="form.items.splice(index, 1)">
                                    &times;
                                </button>
                            </td>
                        </tr>
                        <tr v-if="!form.items.length">
                            <td colspan="6" class="acc-muted">No items yet.</td>
                        </tr>
                    </tbody>
                    <tfoot v-if="form.items.length">
                        <tr>
                            <td colspan="4">Total</td>
                            <td class="acc-num">{{ figure(total) }}</td>
                            <td />
                        </tr>
                    </tfoot>
                </table>
            </div>

            <p v-if="error" class="acc-message acc-message-bad">{{ error }}</p>
            <button type="submit" class="acc-btn acc-btn-primary" style="margin-top: 16px;" :disabled="saving">
                {{ saving ? 'Saving...' : 'Post purchase return' }}
            </button>
        </form>

        <p v-if="notice" class="acc-message acc-message-ok">{{ notice }}</p>
        <p v-if="error && !creating" class="acc-message acc-message-bad">{{ error }}</p>

        <section class="acc-card">
            <div class="acc-head">
                <h2>Purchase returns</h2>
                <button type="button" class="acc-btn acc-btn-small acc-noprint" @click="downloadTable(table, 'purchase-returns')">Export CSV</button>
            </div>
            <div class="acc-table-wrap">
                <table ref="table" class="acc-table">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Number</th>
                            <th>Supplier</th>
                            <th>Items</th>
                            <th class="acc-num">Total</th>
                            <th>Status</th>
                            <th class="acc-noprint" />
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="entry in returns" :key="entry.id">
                            <td style="white-space: nowrap;">{{ entry.date }}</td>
                            <td>
                                <button v-if="entry.voucher_id" type="button" class="acc-link" @click="store.openVoucher = entry.voucher_id">
                                    {{ entry.number }}
                                </button>
                                <template v-else>{{ entry.number }}</template>
                            </td>
                            <td>{{ entry.supplier }}</td>
                            <td>
                                <div v-for="(item, index) in entry.items" :key="index">
                                    {{ item.quantity }} x {{ item.name }} <span class="acc-muted">{{ item.sku }}</span>
                                </div>
                                <div v-if="entry.notes" class="acc-muted acc-small">{{ entry.notes }}</div>
                            </td>
                            <td class="acc-num">{{ figure(entry.total) }}</td>
                            <td>
                                <span class="acc-badge" :class="{ 'acc-badge-void': entry.status === 'void' }">
                                    {{ entry.status === 'void' ? 'Cancelled' : 'Posted' }}
                                </span>
                            </td>
                            <td class="acc-noprint">
                                <button
                                    v-if="store.can.manage && store.can.stock && entry.status === 'posted'"
                                    type="button"
                                    class="acc-btn acc-btn-small acc-btn-danger"
                                    @click="cancel(entry)"
                                >
                                    Cancel
                                </button>
                            </td>
                        </tr>
                        <tr v-if="!returns.length">
                            <td colspan="7" class="acc-muted">No purchase returns yet.</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </section>
    </div>
</template>
