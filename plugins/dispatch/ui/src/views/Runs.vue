<script setup>
/**
 * The list of dispatch runs. A planner sees every run; a rider sees only
 * their own.
 */
import { onMounted, ref, watch } from 'vue';
import { get, money, RUN_BADGE, RUN_STATUS, store } from '../store.js';

const emit = defineEmits(['open', 'new', 'riders']);

const filter = ref('active');
const runs = ref([]);
const summary = ref(null);
const error = ref('');
const loading = ref(true);

async function load() {
    loading.value = true;
    error.value = '';
    const result = await get('runs', { status: filter.value });
    loading.value = false;
    if (result.ok) {
        runs.value = result.data.runs;
        summary.value = result.data.summary || null;
    } else {
        error.value = result.error;
    }
}

const activeRiders = () => store.riders.filter((rider) => rider.is_active).length;

watch(filter, load);
onMounted(load);
</script>

<template>
    <div>
        <div class="dsp-row dsp-noprint" style="margin: 16px 0; justify-content: space-between;">
            <label class="dsp-field" style="min-width: 180px;">
                <span>Show</span>
                <select v-model="filter" class="dsp-select">
                    <option value="active">Loading and out for delivery</option>
                    <option value="settled">Settled</option>
                    <option value="all">All runs</option>
                </select>
            </label>
            <button v-if="store.can.manage && activeRiders()" type="button" class="dsp-btn dsp-btn-primary" @click="emit('new')">
                New run
            </button>
        </div>

        <p v-if="error" class="dsp-message dsp-message-bad">{{ error }}</p>

        <!-- What is on the road right now: a rider's own, or everyone's for a planner. -->
        <div v-if="summary && (summary.runs_out || Number(summary.balance) !== 0)" class="dsp-tiles dsp-noprint" style="margin-bottom: 16px;">
            <div class="dsp-tile"><span>Out now</span><strong>{{ summary.runs_out }}</strong><small>run(s) on the road</small></div>
            <div class="dsp-tile"><span>Stops left</span><strong>{{ summary.stops_left }}</strong><small>{{ summary.stops_done }} done</small></div>
            <div class="dsp-tile"><span>Cash in hand</span><strong>{{ money(summary.cash_in_hand) }}</strong><small>collected, not handed in yet</small></div>
            <div v-if="Number(summary.balance) !== 0" class="dsp-tile">
                <span>{{ store.can.manage ? 'Rider balances' : 'Your balance' }}</span>
                <strong :class="Number(summary.balance) > 0 ? 'dsp-neg' : ''">{{ money(Math.abs(Number(summary.balance))) }}</strong>
                <small v-if="store.can.manage">{{ Number(summary.balance) > 0 ? 'owed to the company' : 'owed to riders' }}</small>
                <small v-else>{{ Number(summary.balance) > 0 ? 'you owe the company' : 'the company owes you' }}</small>
            </div>
        </div>

        <div v-if="store.can.manage && !activeRiders()" class="dsp-card">
            <h2>Add a rider first</h2>
            <p class="dsp-muted">A run needs a rider to carry it. Add your riders, and their vehicles if you want them on the load sheet.</p>
            <button type="button" class="dsp-btn dsp-btn-primary" style="margin-top: 12px;" @click="emit('riders')">Add riders</button>
        </div>

        <div v-else class="dsp-card">
            <p v-if="loading" class="dsp-muted">Loading...</p>
            <p v-else-if="!runs.length" class="dsp-muted">
                {{ store.can.manage ? 'No runs here yet. Press New run to send orders out.' : 'No runs are assigned to you right now.' }}
            </p>
            <div v-else class="dsp-table-wrap">
                <table class="dsp-table">
                    <thead>
                        <tr>
                            <th>Run</th>
                            <th>Date</th>
                            <th>Rider</th>
                            <th>Vehicle</th>
                            <th>Status</th>
                            <th class="dsp-num">Stops</th>
                            <th class="dsp-num">Left</th>
                            <th class="dsp-num">Cash collected</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="run in runs" :key="run.id">
                            <td><button type="button" class="dsp-link" @click="emit('open', run.id)">{{ run.number }}</button></td>
                            <td>{{ run.date }}</td>
                            <td>{{ run.rider }}</td>
                            <td>{{ run.vehicle || '' }}</td>
                            <td><span class="dsp-badge" :class="RUN_BADGE[run.status]">{{ RUN_STATUS[run.status] }}</span></td>
                            <td class="dsp-num">{{ run.stops }}</td>
                            <td class="dsp-num">{{ run.pending }}</td>
                            <td class="dsp-num">{{ money(run.collected) }}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</template>
