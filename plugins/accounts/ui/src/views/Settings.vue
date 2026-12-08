<script setup>
/** Closing date, automatic posting, default money accounts and catch-up tools. */
import { reactive, ref } from 'vue';
import { accountLabel, accountsOf, money, post, store } from '../store.js';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const AUTO = [
    ['sales', 'Sales (orders and counter sales)'],
    ['payments', 'Customer payments and refunds'],
    ['purchases', 'Goods received on purchase orders'],
    ['returns', 'Sales returns'],
    ['adjustments', 'Stock corrections, damage and loss'],
];

const form = reactive({
    lock_date: store.settings.lock_date || '',
    fiscal_start_month: store.settings.fiscal_start_month || 7,
    auto: { ...store.settings.auto },
    cash_account_id: store.settings.cash_account_id || null,
    bank_account_id: store.settings.bank_account_id || null,
});
const message = ref(null);
const busy = ref('');

const say = (ok, text) => { message.value = { ok, text }; };

async function save() {
    const result = await post('settings', { ...form, lock_date: form.lock_date || null });
    if (result.ok) {
        store.settings = result.data.settings;
        say(true, 'Settings saved.');
    } else {
        say(false, result.error);
    }
}

async function sync() {
    busy.value = 'sync';
    const result = await post('sync');
    busy.value = '';
    if (!result.ok) {
        say(false, result.error);
        return;
    }
    const read = result.data.read;
    say(true, `Checked ${read.order} sales, ${read.payment} payments, ${read.purchase_order} purchase orders, ${read.return} returns and ${read.adjustment} stock adjustments. Their vouchers are up to date.`);
}

async function openingStock() {
    busy.value = 'stock';
    const result = await post('opening-stock');
    busy.value = '';
    if (!result.ok) {
        say(false, result.error);
        return;
    }
    say(true, result.data.posted
        ? `Inventory account changed by ${money(result.data.difference)} to match stock worth ${money(result.data.stock_value)}.`
        : `Inventory already matches the stock value of ${money(result.data.stock_value)}.`);
}
</script>

<template>
    <div>
        <p v-if="message" class="acc-message" :class="message.ok ? 'acc-message-ok' : 'acc-message-bad'">
            {{ message.text }}
        </p>

        <form class="acc-card" @submit.prevent="save">
            <h2>Books</h2>
            <div class="acc-grid">
                <label class="acc-field">
                    <span>Books closed up to (nothing can be posted or voided on or before this date)</span>
                    <input v-model="form.lock_date" type="date" class="acc-input">
                </label>
                <label class="acc-field">
                    <span>Financial year starts in</span>
                    <select v-model.number="form.fiscal_start_month" class="acc-select">
                        <option v-for="(name, index) in MONTHS" :key="name" :value="index + 1">{{ name }}</option>
                    </select>
                </label>
                <label class="acc-field">
                    <span>Cash sales go into</span>
                    <select v-model="form.cash_account_id" class="acc-select">
                        <option :value="null">Cash in hand (default)</option>
                        <option v-for="entry in accountsOf((a) => a.kind === 'cash')" :key="entry.id" :value="entry.id">
                            {{ accountLabel(entry) }}
                        </option>
                    </select>
                </label>
                <label class="acc-field">
                    <span>Card, transfer and cheque payments go into</span>
                    <select v-model="form.bank_account_id" class="acc-select">
                        <option :value="null">Bank account (default)</option>
                        <option v-for="entry in accountsOf((a) => a.kind === 'bank')" :key="entry.id" :value="entry.id">
                            {{ accountLabel(entry) }}
                        </option>
                    </select>
                </label>
            </div>

            <h3>Post automatically</h3>
            <label
                v-for="[key, label] in AUTO"
                :key="key"
                style="display: flex; gap: 8px; align-items: center; margin-top: 6px;"
            >
                <input v-model="form.auto[key]" type="checkbox">
                <span>{{ label }}</span>
            </label>

            <div class="acc-row" style="margin-top: 16px;">
                <button type="submit" class="acc-btn acc-btn-primary">Save settings</button>
            </div>
        </form>

        <section class="acc-card">
            <h2>Catch up</h2>
            <p class="acc-muted" style="margin: 0 0 12px;">
                Posts vouchers for sales, payments, purchases, returns and stock corrections that have none yet,
                for example records made before Accounts was switched on. Safe to run again.
            </p>
            <button type="button" class="acc-btn" :disabled="busy !== ''" @click="sync">
                {{ busy === 'sync' ? 'Working...' : 'Post missing vouchers' }}
            </button>

            <h3>Opening stock</h3>
            <p class="acc-muted" style="margin: 0 0 12px;">
                Sets the Inventory account to what the stock on hand is worth at purchase price, against Opening
                balance equity. Use it once when you start, after products and their costs are entered.
            </p>
            <button type="button" class="acc-btn" :disabled="busy !== ''" @click="openingStock">
                {{ busy === 'stock' ? 'Working...' : 'Match inventory to stock value' }}
            </button>
        </section>
    </div>
</template>
