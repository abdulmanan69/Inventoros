<script setup>
/**
 * Riders and vehicles. A rider linked to a user signs in and sees only their
 * own runs.
 */
import { computed, reactive, ref } from 'vue';
import { get, money, post, store } from '../store.js';

const error = ref('');
const notice = ref('');

const rider = reactive({ open: false, id: null, name: '', phone: '', user_id: null, is_active: true });
const vehicle = reactive({ open: false, id: null, name: '', plate: '', is_active: true });
// The balance of one rider: what was short or over, and what was paid since.
const ledger = reactive({ open: false, id: null, entries: [], amount: '', note: '', busy: false });

const ledgerRider = computed(() => store.riders.find((row) => row.id === ledger.id) || null);
const KIND = { shortage: 'Cash short', excess: 'Cash over', repayment: 'Paid back', payout: 'Paid to rider' };

function editRider(row = null) {
    error.value = '';
    notice.value = '';
    vehicle.open = false;
    ledger.open = false;
    Object.assign(rider, row
        ? { open: true, id: row.id, name: row.name, phone: row.phone || '', user_id: row.user_id, is_active: row.is_active }
        : { open: true, id: null, name: '', phone: '', user_id: null, is_active: true });
}

async function openLedger(row) {
    error.value = '';
    notice.value = '';
    rider.open = false;
    vehicle.open = false;
    Object.assign(ledger, { open: true, id: row.id, entries: [], amount: String(Math.abs(Number(row.balance || 0)) || ''), note: '' });
    const result = await get(`riders/${row.id}/entries`);
    if (result.ok) {
        ledger.entries = result.data.entries;
    } else {
        error.value = result.error;
    }
}

async function savePayment() {
    error.value = '';
    ledger.busy = true;
    const result = await post(`riders/${ledger.id}/payment`, { amount: ledger.amount, note: ledger.note || null });
    ledger.busy = false;
    if (!result.ok) {
        error.value = result.error;
        return;
    }
    store.riders = result.data.riders;
    ledger.entries = result.data.entries;
    ledger.amount = String(Math.abs(Number(ledgerRider.value?.balance || 0)) || '');
    ledger.note = '';
    notice.value = 'Saved.';
}

const owes = (row) => Number(row?.balance || 0) > 0.004;
const owed = (row) => Number(row?.balance || 0) < -0.004;

function editVehicle(row = null) {
    error.value = '';
    notice.value = '';
    rider.open = false;
    ledger.open = false;
    Object.assign(vehicle, row
        ? { open: true, id: row.id, name: row.name, plate: row.plate || '', is_active: row.is_active }
        : { open: true, id: null, name: '', plate: '', is_active: true });
}

async function saveRider() {
    error.value = '';
    const result = await post(rider.id ? `riders/${rider.id}` : 'riders', {
        name: rider.name, phone: rider.phone || null, user_id: rider.user_id || null, is_active: rider.is_active,
    });
    if (!result.ok) {
        error.value = result.error;
        return;
    }
    store.riders = result.data.riders;
    rider.open = false;
    notice.value = 'Rider saved.';
}

async function saveVehicle() {
    error.value = '';
    const result = await post(vehicle.id ? `vehicles/${vehicle.id}` : 'vehicles', {
        name: vehicle.name, plate: vehicle.plate || null, is_active: vehicle.is_active,
    });
    if (!result.ok) {
        error.value = result.error;
        return;
    }
    store.vehicles = result.data.vehicles;
    vehicle.open = false;
    notice.value = 'Vehicle saved.';
}

const userName = (id) => store.users.find((user) => user.id === id)?.name || '';
</script>

<template>
    <div style="margin-top: 16px;">
        <p v-if="error" class="dsp-message dsp-message-bad">{{ error }}</p>
        <p v-if="notice" class="dsp-message dsp-message-ok">{{ notice }}</p>

        <form v-if="rider.open" class="dsp-card" style="margin-bottom: 16px;" @submit.prevent="saveRider">
            <div class="dsp-head">
                <h2>{{ rider.id ? 'Edit rider' : 'New rider' }}</h2>
                <button type="button" class="dsp-btn dsp-btn-small" @click="rider.open = false">Cancel</button>
            </div>
            <div class="dsp-grid">
                <label class="dsp-field">
                    <span>Name</span>
                    <input v-model="rider.name" type="text" class="dsp-input" maxlength="120" required>
                </label>
                <label class="dsp-field">
                    <span>Phone (optional)</span>
                    <input v-model="rider.phone" type="tel" class="dsp-input" maxlength="40">
                </label>
                <label class="dsp-field">
                    <span>Signs in as (optional)</span>
                    <select v-model="rider.user_id" class="dsp-select">
                        <option :value="null">No login: the office marks the stops</option>
                        <option v-for="user in store.users" :key="user.id" :value="user.id">{{ user.name }}</option>
                    </select>
                </label>
                <label class="dsp-field">
                    <span>Status</span>
                    <select v-model="rider.is_active" class="dsp-select">
                        <option :value="true">Active</option>
                        <option :value="false">Not active</option>
                    </select>
                </label>
            </div>
            <p class="dsp-muted dsp-small" style="margin-top: 8px;">
                To let a rider mark deliveries on their phone, create a user for them with the Rider role, then pick that user here.
            </p>
            <button type="submit" class="dsp-btn dsp-btn-primary" style="margin-top: 12px;">Save rider</button>
        </form>

        <form v-if="vehicle.open" class="dsp-card" style="margin-bottom: 16px;" @submit.prevent="saveVehicle">
            <div class="dsp-head">
                <h2>{{ vehicle.id ? 'Edit vehicle' : 'New vehicle' }}</h2>
                <button type="button" class="dsp-btn dsp-btn-small" @click="vehicle.open = false">Cancel</button>
            </div>
            <div class="dsp-grid">
                <label class="dsp-field">
                    <span>Name</span>
                    <input v-model="vehicle.name" type="text" class="dsp-input" maxlength="120" placeholder="Loader rickshaw, van, bike" required>
                </label>
                <label class="dsp-field">
                    <span>Number plate (optional)</span>
                    <input v-model="vehicle.plate" type="text" class="dsp-input" maxlength="40">
                </label>
                <label class="dsp-field">
                    <span>Status</span>
                    <select v-model="vehicle.is_active" class="dsp-select">
                        <option :value="true">Active</option>
                        <option :value="false">Not active</option>
                    </select>
                </label>
            </div>
            <button type="submit" class="dsp-btn dsp-btn-primary" style="margin-top: 12px;">Save vehicle</button>
        </form>

        <div v-if="ledger.open && ledgerRider" class="dsp-card" style="margin-bottom: 16px;">
            <div class="dsp-head">
                <h2>Balance of {{ ledgerRider.name }}</h2>
                <button type="button" class="dsp-btn dsp-btn-small" @click="ledger.open = false">Close</button>
            </div>
            <p v-if="owes(ledgerRider)" class="dsp-neg">{{ ledgerRider.name }} owes {{ money(ledgerRider.balance) }}.</p>
            <p v-else-if="owed(ledgerRider)">{{ ledgerRider.name }} is owed {{ money(Math.abs(Number(ledgerRider.balance))) }}.</p>
            <p v-else class="dsp-muted">Nothing is owed either way.</p>

            <form v-if="owes(ledgerRider) || owed(ledgerRider)" style="margin-top: 12px;" @submit.prevent="savePayment">
                <div class="dsp-grid">
                    <label class="dsp-field">
                        <span>{{ owes(ledgerRider) ? 'Cash the rider pays back now' : 'Cash paid to the rider now' }}</span>
                        <input v-model="ledger.amount" type="number" min="0.01" step="0.01" class="dsp-input dsp-num" required>
                    </label>
                    <label class="dsp-field">
                        <span>Note (optional)</span>
                        <input v-model="ledger.note" type="text" class="dsp-input" maxlength="500">
                    </label>
                </div>
                <p v-if="store.accounts" class="dsp-muted dsp-small" style="margin-top: 8px;">Posted to Accounts: Cash in hand and Employee advances.</p>
                <button type="submit" class="dsp-btn dsp-btn-primary" style="margin-top: 12px;" :disabled="ledger.busy">
                    {{ owes(ledgerRider) ? 'Record cash received' : 'Record cash paid' }}
                </button>
            </form>

            <div v-if="ledger.entries.length" class="dsp-table-wrap" style="margin-top: 16px;">
                <table class="dsp-table">
                    <thead><tr><th>Date</th><th>What</th><th>Run</th><th>Note</th><th class="dsp-num">Rider owes</th><th class="dsp-num">Rider is owed</th></tr></thead>
                    <tbody>
                        <tr v-for="entry in ledger.entries" :key="entry.id">
                            <td>{{ entry.date }}</td>
                            <td>{{ KIND[entry.kind] || entry.kind }}</td>
                            <td>{{ entry.run || '' }}</td>
                            <td>{{ entry.note || '' }}</td>
                            <td class="dsp-num">{{ Number(entry.amount) > 0 ? money(entry.amount) : '' }}</td>
                            <td class="dsp-num">{{ Number(entry.amount) < 0 ? money(Math.abs(Number(entry.amount))) : '' }}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>

        <div class="dsp-two">
            <div class="dsp-card">
                <div class="dsp-head">
                    <h2>Riders</h2>
                    <button type="button" class="dsp-btn dsp-btn-small dsp-btn-primary" @click="editRider()">Add rider</button>
                </div>
                <p v-if="!store.riders.length" class="dsp-muted">No riders yet.</p>
                <div v-else class="dsp-table-wrap">
                    <table class="dsp-table">
                        <thead><tr><th>Name</th><th>Phone</th><th>Signs in as</th><th>Status</th><th class="dsp-num">Balance</th><th></th></tr></thead>
                        <tbody>
                            <tr v-for="row in store.riders" :key="row.id">
                                <td>{{ row.name }}</td>
                                <td>{{ row.phone || '' }}</td>
                                <td>{{ row.user_id ? userName(row.user_id) : '' }}</td>
                                <td><span class="dsp-badge" :class="row.is_active ? 'dsp-badge-good' : ''">{{ row.is_active ? 'Active' : 'Not active' }}</span></td>
                                <td class="dsp-num">
                                    <button type="button" class="dsp-link" :class="{ 'dsp-neg': owes(row) }" @click="openLedger(row)">
                                        {{ owes(row) ? `Owes ${money(row.balance)}` : owed(row) ? `Owed ${money(Math.abs(Number(row.balance)))}` : 'Nothing owed' }}
                                    </button>
                                </td>
                                <td><button type="button" class="dsp-link" @click="editRider(row)">Edit</button></td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <div class="dsp-card" style="margin-top: 0;">
                <div class="dsp-head">
                    <h2>Vehicles</h2>
                    <button type="button" class="dsp-btn dsp-btn-small dsp-btn-primary" @click="editVehicle()">Add vehicle</button>
                </div>
                <p v-if="!store.vehicles.length" class="dsp-muted">No vehicles yet. A run can go out without one.</p>
                <div v-else class="dsp-table-wrap">
                    <table class="dsp-table">
                        <thead><tr><th>Name</th><th>Number plate</th><th>Status</th><th></th></tr></thead>
                        <tbody>
                            <tr v-for="row in store.vehicles" :key="row.id">
                                <td>{{ row.name }}</td>
                                <td>{{ row.plate || '' }}</td>
                                <td><span class="dsp-badge" :class="row.is_active ? 'dsp-badge-good' : ''">{{ row.is_active ? 'Active' : 'Not active' }}</span></td>
                                <td><button type="button" class="dsp-link" @click="editVehicle(row)">Edit</button></td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
</template>
