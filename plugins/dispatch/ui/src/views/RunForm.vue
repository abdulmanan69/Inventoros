<script setup>
/**
 * Build a run: who carries it, and which orders go on it. Also used to add
 * more orders to a run that has not gone out yet.
 */
import { computed, onMounted, reactive, ref } from 'vue';
import { get, money, post, store } from '../store.js';

const props = defineProps({
    // Set when adding orders to an existing run.
    runId: { type: Number, default: null },
});
const emit = defineEmits(['saved', 'cancel', 'riders']);

const riders = computed(() => store.riders.filter((rider) => rider.is_active));
const vehicles = computed(() => store.vehicles.filter((vehicle) => vehicle.is_active));

const form = reactive({ date: store.today, rider_id: riders.value[0]?.id ?? null, vehicle_id: null, notes: '' });
const orders = ref([]);
const picked = ref([]);
const search = ref('');
const error = ref('');
const loading = ref(true);
const saving = ref(false);

const shown = computed(() => {
    const term = search.value.trim().toLowerCase();
    if (!term) {
        return orders.value;
    }
    return orders.value.filter((order) => `${order.number} ${order.customer || ''} ${order.address || ''}`.toLowerCase().includes(term));
});

const pickedOrders = computed(() => orders.value.filter((order) => picked.value.includes(order.id)));
const toCollect = computed(() => pickedOrders.value.reduce((sum, order) => sum + Number(order.due || 0), 0));
const allShownPicked = computed(() => shown.value.length > 0 && shown.value.every((order) => picked.value.includes(order.id)));

function toggleAll() {
    const ids = shown.value.map((order) => order.id);
    picked.value = allShownPicked.value
        ? picked.value.filter((id) => !ids.includes(id))
        : [...new Set([...picked.value, ...ids])];
}

async function load() {
    const result = await get('orders');
    loading.value = false;
    if (result.ok) {
        orders.value = result.data.orders;
    } else {
        error.value = result.error;
    }
}

async function save() {
    error.value = '';
    saving.value = true;
    const result = props.runId
        ? await post(`runs/${props.runId}/orders`, { order_ids: picked.value })
        : await post('runs', {
            date: form.date,
            rider_id: form.rider_id,
            vehicle_id: form.vehicle_id || null,
            notes: form.notes || null,
            order_ids: picked.value,
        });
    saving.value = false;
    if (!result.ok) {
        error.value = result.error;
        return;
    }
    emit('saved', result.data.run.id);
}

onMounted(load);
</script>

<template>
    <form class="dsp-card" style="margin-top: 16px;" @submit.prevent="save">
        <div class="dsp-head">
            <h2>{{ runId ? 'Add orders to the run' : 'New run' }}</h2>
            <button type="button" class="dsp-btn dsp-btn-small" @click="emit('cancel')">Cancel</button>
        </div>

        <div v-if="!runId" class="dsp-grid">
            <label class="dsp-field">
                <span>Date</span>
                <input v-model="form.date" type="date" class="dsp-input" required>
            </label>
            <label class="dsp-field">
                <span>Rider</span>
                <select v-model="form.rider_id" class="dsp-select" required>
                    <option v-for="rider in riders" :key="rider.id" :value="rider.id">{{ rider.name }}</option>
                </select>
            </label>
            <label class="dsp-field">
                <span>Vehicle (optional)</span>
                <select v-model="form.vehicle_id" class="dsp-select">
                    <option :value="null">None</option>
                    <option v-for="vehicle in vehicles" :key="vehicle.id" :value="vehicle.id">
                        {{ vehicle.name }}{{ vehicle.plate ? ` (${vehicle.plate})` : '' }}
                    </option>
                </select>
            </label>
            <label class="dsp-field">
                <span>Note (optional)</span>
                <input v-model="form.notes" type="text" class="dsp-input" maxlength="500">
            </label>
        </div>

        <h3>Orders to send</h3>
        <p v-if="loading" class="dsp-muted">Loading...</p>
        <p v-else-if="!orders.length" class="dsp-muted">
            No orders are waiting for delivery. Orders that are pending, processing or shipped appear here; counter sales and orders already on a run do not.
        </p>
        <template v-else>
            <label class="dsp-field" style="max-width: 360px; margin-bottom: 12px;">
                <span>Find an order</span>
                <input v-model="search" type="search" class="dsp-input" placeholder="Order number, customer or address">
            </label>
            <div class="dsp-table-wrap">
                <table class="dsp-table">
                    <thead>
                        <tr>
                            <th><input type="checkbox" class="dsp-check" :checked="allShownPicked" aria-label="Select all shown orders" @change="toggleAll"></th>
                            <th>Order</th>
                            <th>Customer</th>
                            <th>Address</th>
                            <th>Status</th>
                            <th class="dsp-num">Items</th>
                            <th class="dsp-num">To collect</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="order in shown" :key="order.id">
                            <td><input v-model="picked" type="checkbox" class="dsp-check" :value="order.id" :aria-label="`Select order ${order.number}`"></td>
                            <td>{{ order.number }}</td>
                            <td>{{ order.customer }}<div v-if="order.phone" class="dsp-muted dsp-small">{{ order.phone }}</div></td>
                            <td>{{ order.address || '' }}</td>
                            <td>{{ order.status }}</td>
                            <td class="dsp-num">{{ order.items_count }}</td>
                            <td class="dsp-num">{{ money(order.due) }}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </template>

        <p v-if="error" class="dsp-message dsp-message-bad">{{ error }}</p>

        <div class="dsp-row" style="margin-top: 16px; justify-content: space-between;">
            <span>{{ picked.length }} selected, {{ money(toCollect) }} to collect</span>
            <button type="submit" class="dsp-btn dsp-btn-primary" :disabled="saving || !picked.length || (!runId && !form.rider_id)">
                {{ runId ? 'Add to run' : 'Create run' }}
            </button>
        </div>
    </form>
</template>
