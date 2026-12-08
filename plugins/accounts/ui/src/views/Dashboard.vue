<script setup>
/** Where the business stands today: money, dues, and this month's result. */
import { computed, onMounted, ref } from 'vue';
import { figure, get, money, monthStart, store, typeLabel } from '../store.js';

const emit = defineEmits(['report', 'go']);
const data = ref(null);
const error = ref('');

const peak = computed(() => Math.max(1, ...(data.value?.trend || []).flatMap((m) => [m.income, m.expenses])));
const height = (value) => `${Math.max(2, Math.round((Math.max(0, value) / peak.value) * 100))}%`;

onMounted(async () => {
    const result = await get('dashboard');
    if (result.ok) {
        data.value = result.data;
    } else {
        error.value = result.error;
    }
});

const period = () => ({ from: monthStart(), to: store.today });
</script>

<template>
    <div>
        <p v-if="error" class="acc-message acc-message-bad">{{ error }}</p>
        <p v-if="!data && !error" class="acc-muted">Loading...</p>

        <template v-if="data">
            <div class="acc-tiles">
                <div class="acc-tile">
                    <span>Cash in hand</span>
                    <strong :class="{ 'acc-neg': data.cash < 0 }">{{ money(data.cash) }}</strong>
                </div>
                <div class="acc-tile">
                    <span>Bank balance</span>
                    <strong :class="{ 'acc-neg': data.bank < 0 }">{{ money(data.bank) }}</strong>
                </div>
                <div class="acc-tile">
                    <span>Customers owe you</span>
                    <strong>{{ money(data.receivable) }}</strong>
                    <small>
                        <button type="button" class="acc-link" @click="emit('report', { name: 'receivables' })">
                            Who owes
                        </button>
                    </small>
                </div>
                <div class="acc-tile">
                    <span>You owe suppliers</span>
                    <strong>{{ money(data.payable) }}</strong>
                    <small>
                        <button type="button" class="acc-link" @click="emit('report', { name: 'payables' })">
                            Who to pay
                        </button>
                    </small>
                </div>
                <div class="acc-tile">
                    <span>Stock value in the books</span>
                    <strong>{{ money(data.inventory) }}</strong>
                </div>
            </div>

            <div class="acc-two" style="margin-top: 16px;">
                <section class="acc-card">
                    <h2>This month</h2>
                    <div class="acc-tiles">
                        <div class="acc-tile">
                            <span>Income</span>
                            <strong>{{ money(data.month.income) }}</strong>
                        </div>
                        <div class="acc-tile">
                            <span>Costs and expenses</span>
                            <strong>{{ money(data.month.expenses) }}</strong>
                        </div>
                        <div class="acc-tile">
                            <span>{{ data.month.profit < 0 ? 'Loss' : 'Profit' }}</span>
                            <strong :class="data.month.profit < 0 ? 'acc-neg' : 'acc-pos'">
                                {{ money(Math.abs(data.month.profit)) }}
                            </strong>
                        </div>
                    </div>
                    <p class="acc-small acc-muted" style="margin: 12px 0 0;">
                        Year so far (from {{ data.year.from }}): income {{ money(data.year.income) }},
                        {{ data.year.profit < 0 ? 'loss' : 'profit' }} {{ money(Math.abs(data.year.profit)) }}.
                        <button
                            type="button"
                            class="acc-link"
                            @click="emit('report', { name: 'profit-loss', params: period() })"
                        >
                            Profit and loss
                        </button>
                    </p>
                </section>

                <section class="acc-card">
                    <h2>Last six months</h2>
                    <div class="acc-bars" role="img" aria-label="Income and expenses for the last six months">
                        <div v-for="entry in data.trend" :key="entry.month">
                            <div class="acc-bar-pair">
                                <i :style="{ height: height(entry.income) }" :title="`Income ${figure(entry.income) || '0'}`" />
                                <i :style="{ height: height(entry.expenses) }" :title="`Expenses ${figure(entry.expenses) || '0'}`" />
                            </div>
                            <small>{{ entry.month.slice(5) }}/{{ entry.month.slice(2, 4) }}</small>
                        </div>
                    </div>
                    <p class="acc-small acc-muted" style="margin: 8px 0 0;">Green is income, red is costs and expenses.</p>
                </section>
            </div>

            <section class="acc-card" style="margin-top: 16px;">
                <div class="acc-head">
                    <h2>Latest vouchers</h2>
                    <button type="button" class="acc-btn acc-btn-small" @click="emit('go', 'vouchers')">All vouchers</button>
                </div>
                <div class="acc-table-wrap">
                    <table class="acc-table">
                        <tbody>
                            <tr v-for="row in data.recent" :key="row.id">
                                <td style="white-space: nowrap;">{{ row.date }}</td>
                                <td>
                                    <button type="button" class="acc-link" @click="store.openVoucher = row.id">
                                        {{ row.number }}
                                    </button>
                                </td>
                                <td>{{ typeLabel(row.type) }}</td>
                                <td>{{ row.payee || row.narration }}</td>
                                <td class="acc-num">{{ figure(row.amount) }}</td>
                            </tr>
                            <tr v-if="!data.recent.length">
                                <td class="acc-muted">
                                    Nothing posted yet. Sales and purchases post themselves; use Settings to bring in
                                    records made before Accounts was switched on.
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </section>
        </template>
    </div>
</template>
