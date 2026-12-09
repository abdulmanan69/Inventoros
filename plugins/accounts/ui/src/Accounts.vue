<script setup>
/**
 * Accounts: one page with its own sections. The section is kept in the URL
 * hash so a reload or a shared link opens the same screen.
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { loadBoot, store } from './store.js';
import Dashboard from './views/Dashboard.vue';
import Vouchers from './views/Vouchers.vue';
import Chart from './views/Chart.vue';
import Assets from './views/Assets.vue';
import Employees from './views/Employees.vue';
import PurchaseReturns from './views/PurchaseReturns.vue';
import Cheques from './views/Cheques.vue';
import Reconcile from './views/Reconcile.vue';
import Payroll from './views/Payroll.vue';
import Budgets from './views/Budgets.vue';
import Reports from './views/Reports.vue';
import Settings from './views/Settings.vue';
import VoucherDialog from './views/VoucherDialog.vue';

const {
    layouts: { AppLayout },
    ui: { PageHeader },
    Inertia: { Head },
} = window.Inventoros;

const props = defineProps({
    title: { type: String, default: 'Accounts' },
    dataUrl: { type: String, required: true },
    actionUrl: { type: String, required: true },
    currency: { type: String, default: 'USD' },
    organization: { type: String, default: '' },
});

store.dataUrl = props.dataUrl;
store.actionUrl = props.actionUrl;
store.currency = props.currency;
store.organization = props.organization;

const sections = computed(() => [
    { name: 'overview', label: 'Overview' },
    { name: 'vouchers', label: 'Vouchers' },
    { name: 'expenses', label: 'Expenses' },
    { name: 'purchase-returns', label: 'Purchase returns' },
    { name: 'cheques', label: 'Cheques' },
    { name: 'reconcile', label: 'Bank reconciliation' },
    { name: 'assets', label: 'Assets' },
    { name: 'employees', label: 'Employees' },
    { name: 'payroll', label: 'Payroll' },
    { name: 'budgets', label: 'Budgets and cost centres' },
    { name: 'chart', label: 'Accounts and banks' },
    { name: 'reports', label: 'Reports' },
    ...(store.can.manage ? [{ name: 'settings', label: 'Settings' }] : []),
]);

const section = ref('overview');
const error = ref('');

function readHash() {
    const name = window.location.hash.replace(/^#\/?/, '');
    section.value = sections.value.some((entry) => entry.name === name) ? name : 'overview';
}

function go(name) {
    section.value = name;
    window.history.replaceState(null, '', `#${name}`);
}

function showReport(report) {
    store.openReport = report;
    go('reports');
}

onMounted(async () => {
    const result = await loadBoot();
    if (!result.ok) {
        error.value = result.error;
    }
    readHash();
    window.addEventListener('hashchange', readHash);
});

onBeforeUnmount(() => window.removeEventListener('hashchange', readHash));
</script>

<template>
    <Head :title="title" />
    <AppLayout>
        <div class="acc">
            <PageHeader
                title="Accounts"
                description="Vouchers, cash and bank, cheques, payroll, budgets, and the books up to the balance sheet."
            />

            <p v-if="error" class="acc-message acc-message-bad">{{ error }}</p>

            <template v-if="store.ready">
                <nav class="acc-nav" aria-label="Accounts sections">
                    <button
                        v-for="entry in sections"
                        :key="entry.name"
                        type="button"
                        class="acc-tab"
                        :class="{ 'acc-tab-on': section === entry.name }"
                        :aria-current="section === entry.name ? 'page' : undefined"
                        @click="go(entry.name)"
                    >
                        {{ entry.label }}
                    </button>
                </nav>

                <Dashboard v-if="section === 'overview'" @report="showReport" @go="go" />
                <Vouchers v-else-if="section === 'vouchers'" key="all" />
                <Vouchers v-else-if="section === 'expenses'" key="expense" preset="expense" />
                <PurchaseReturns v-else-if="section === 'purchase-returns'" />
                <Cheques v-else-if="section === 'cheques'" />
                <Reconcile v-else-if="section === 'reconcile'" />
                <Payroll v-else-if="section === 'payroll'" />
                <Budgets v-else-if="section === 'budgets'" @report="showReport" />
                <Assets v-else-if="section === 'assets'" />
                <Employees v-else-if="section === 'employees'" @report="showReport" />
                <Chart v-else-if="section === 'chart'" @report="showReport" />
                <Reports v-else-if="section === 'reports'" />
                <Settings v-else-if="section === 'settings'" />

                <VoucherDialog v-if="store.openVoucher" />
            </template>
            <p v-else-if="!error" class="acc-muted">Loading...</p>
        </div>
    </AppLayout>
</template>
