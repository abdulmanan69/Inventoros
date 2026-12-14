<script setup>
/**
 * One run: its stops, the load sheet, marking each stop and settling the
 * cash. The stop cards are laid out for a phone, because the rider uses them
 * at the customer's door.
 */
import { computed, onMounted, reactive, ref } from 'vue';
import PrintBrand from './PrintBrand.vue';
import { confirmBox, get, loadBoot, money, post, RUN_BADGE, RUN_STATUS, STOP_BADGE, STOP_STATUS, store } from '../store.js';
import RunForm from './RunForm.vue';
import SignaturePad from './SignaturePad.vue';

const props = defineProps({ id: { type: Number, required: true } });
const emit = defineEmits(['back']);

const run = ref(null);
const stops = ref([]);
const error = ref('');
const notice = ref('');
const adding = ref(false);
const busy = ref(false);

// The stop being marked, and what the rider enters for it.
const marking = reactive({ id: null, status: 'delivered', collected: '', method: 'cash', reference: '', note: '', received_by: '', signature: '', partial: false, refused: {} });
// The delivery note of a customer being written, and signatures already fetched.
const noting = reactive({ stop: null, text: '' });
const signatures = reactive({});
const settle = reactive({ open: false, cash_handed: '', note: '', goods_back: true });
// A delivered stop whose cash was typed wrong.
const fixing = reactive({ id: null, collected: '', method: 'cash', reference: '', note: '' });
// Another rider takes over a run that is out.
const handing = reactive({ open: false, rider_id: '', vehicle_id: '' });

const METHODS = { cash: 'Cash', bank_transfer: 'Bank transfer', cheque: 'Cheque' };

const manage = computed(() => store.can.manage);
const canMark = computed(() => run.value?.status === 'out' && (store.can.manage || store.can.deliver));
const waitingReturns = computed(() => stops.value.filter((stop) => stop.return?.waiting));
const difference = computed(() => Number(settle.cash_handed || 0) - Number(run.value?.cash || 0));
// Paid by bank transfer or cheque: recorded on the orders, not carried by the rider.
const notCash = computed(() => Number(run.value?.collected || 0) - Number(run.value?.cash || 0));
const untouched = computed(() => run.value?.status === 'out' && run.value.pending === run.value.stops);
const otherRiders = computed(() => store.riders.filter((rider) => rider.is_active && rider.id !== run.value?.rider_id));
const activeVehicles = computed(() => store.vehicles.filter((vehicle) => vehicle.is_active));

function apply(data) {
    run.value = data.run;
    stops.value = data.stops;
}

async function load() {
    const result = await get(`runs/${props.id}`);
    if (result.ok) {
        apply(result.data);
    } else {
        error.value = result.error;
    }
}

async function act(path, body, done) {
    error.value = '';
    notice.value = '';
    busy.value = true;
    const result = await post(path, body);
    busy.value = false;
    if (!result.ok) {
        error.value = result.error;
        return false;
    }
    apply(result.data);
    notice.value = typeof done === 'function' ? done(result.data) : done;
    return true;
}

async function sendOut() {
    if (await confirmBox(`Send ${run.value.number} out? Its ${run.value.stops} order(s) will be marked shipped.`, { danger: false })) {
        await act(`runs/${props.id}/dispatch`, {}, 'The run is out for delivery.');
    }
}

async function cancelRun() {
    if (await confirmBox(`Cancel ${run.value.number}? Its orders go back to the waiting list.`)) {
        await act(`runs/${props.id}/cancel`, {}, 'Run cancelled.');
    }
}

async function recall() {
    if (await confirmBox(`Call ${run.value.number} back? It returns to loading, where you can change its orders or cancel it. The orders stay marked shipped.`, { danger: false })) {
        await act(`runs/${props.id}/recall`, {}, 'The run is back in loading.');
    }
}

function startHandover() {
    error.value = '';
    notice.value = '';
    Object.assign(handing, { open: true, rider_id: '', vehicle_id: run.value.vehicle_id || '' });
}

async function saveHandover() {
    const ok = await act(`runs/${props.id}/handover`, { rider_id: handing.rider_id, vehicle_id: handing.vehicle_id || null },
        (data) => (data.moved
            ? `${data.moved.stops} stop(s) moved to new run ${data.moved.number} for ${data.moved.rider}. Settle this run with ${run.value.rider} for the stops already done.`
            : `The run now belongs to ${run.value.rider}.`));
    if (ok) {
        handing.open = false;
    }
}

async function removeStop(stop) {
    if (await confirmBox(`Take order ${stop.order?.number} off this run?`)) {
        await act(`stops/${stop.id}/remove`, {}, 'Order taken off the run.');
    }
}

function startMark(stop, status) {
    error.value = '';
    notice.value = '';
    Object.assign(marking, {
        id: stop.id,
        status,
        collected: status === 'delivered' ? String(Number(stop.order?.due || 0)) : '',
        method: 'cash',
        reference: '',
        note: '',
        received_by: '',
        signature: '',
        partial: false,
        refused: {},
    });
}

function startNote(stop) {
    error.value = '';
    notice.value = '';
    Object.assign(noting, { stop: stop.id, text: stop.order?.delivery_note || '' });
}

async function saveNote(stop) {
    busy.value = true;
    const result = await post(`customers/${stop.order.customer_id}/note`, { note: noting.text || null });
    busy.value = false;
    if (!result.ok) {
        error.value = result.error;
        return;
    }
    noting.stop = null;
    notice.value = 'Delivery note saved. It will show on every delivery to this customer.';
    load();
}

async function showSignature(stop) {
    if (signatures[stop.id]) {
        delete signatures[stop.id];
        return;
    }
    const result = await get(`stops/${stop.id}/signature`);
    if (result.ok && result.data.signature) {
        signatures[stop.id] = result.data.signature;
    } else {
        error.value = result.error || 'The signature could not be loaded.';
    }
}

// Where the phone is right now, as proof of where the stop was marked.
// Best effort: no answer within a few seconds, or no permission, is fine.
function whereAmI() {
    return new Promise((resolve) => {
        if (!navigator.geolocation) {
            resolve(null);
            return;
        }
        const timer = setTimeout(() => resolve(null), 5000);
        navigator.geolocation.getCurrentPosition(
            (position) => {
                clearTimeout(timer);
                resolve({ lat: position.coords.latitude, lng: position.coords.longitude });
            },
            () => {
                clearTimeout(timer);
                resolve(null);
            },
            { enableHighAccuracy: true, timeout: 4500, maximumAge: 60000 },
        );
    });
}

const mapUrl = (address) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
const pinUrl = (stop) => `https://www.google.com/maps/search/?api=1&query=${stop.lat},${stop.lng}`;

// A phone number in the form WhatsApp wants: digits only, with the country
// code. A local number starting with 0 is taken as Pakistani (0300... -> 92300...).
function waNumber(phone) {
    const digits = String(phone || '').replace(/\D/g, '');
    if (digits.length < 9) {
        return '';
    }
    if (digits.startsWith('00')) {
        return digits.slice(2);
    }
    return digits.startsWith('0') ? `92${digits.slice(1)}` : digits;
}

const waUrl = (phone, text) => `https://wa.me/${waNumber(phone)}?text=${encodeURIComponent(text)}`;

function onTheWayText(stop) {
    const due = Number(stop.order?.due || 0);
    return `Assalam o Alaikum. Your order ${stop.order?.number} from ${store.organization} is on the way with our rider ${run.value.rider}.`
        + (due > 0 ? ` Amount to pay: ${money(due)}.` : '');
}

function receiptText(stop) {
    const lines = [`${store.organization}: delivery receipt`, `Order ${stop.order?.number}, delivered ${String(stop.done_at || '').slice(0, 10)}`];
    (stop.order?.items || []).forEach((item) => lines.push(`${item.quantity} x ${item.name}`));
    if (stop.refused) {
        lines.push(`Not taken: ${stop.refused}`);
    }
    lines.push(`Received: ${money(stop.collected)}${Number(stop.collected) > 0 ? ` (${METHODS[stop.method] || stop.method})` : ''}`);
    if (Number(stop.order?.due || 0) > 0) {
        lines.push(`Balance: ${money(stop.order.due)}`);
    }
    if (stop.received_by) {
        lines.push(`Received by: ${stop.received_by}`);
    }
    lines.push('Thank you.');
    return lines.join('\n');
}

async function move(stop, direction) {
    await act(`stops/${stop.id}/move`, { direction }, '');
}

async function saveMark() {
    busy.value = true;
    const place = await whereAmI();
    const ok = await act(`stops/${marking.id}/result`, {
        status: marking.status,
        received_by: marking.status === 'delivered' ? (marking.received_by || null) : null,
        signature: marking.status === 'delivered' ? (marking.signature || null) : null,
        lat: place?.lat ?? null,
        lng: place?.lng ?? null,
        collected: marking.status === 'delivered' ? (marking.collected === '' ? 0 : marking.collected) : null,
        method: marking.status === 'delivered' ? marking.method : null,
        reference: marking.status === 'delivered' && marking.method !== 'cash' ? (marking.reference || null) : null,
        refused: marking.status === 'delivered' && marking.partial
            ? Object.entries(marking.refused).filter(([, quantity]) => Number(quantity) > 0)
                .map(([id, quantity]) => ({ order_item_id: Number(id), quantity: Number(quantity) }))
            : [],
        note: marking.note || null,
    }, marking.status === 'delivered' ? 'Marked delivered.' : 'Marked. The order can go on another run.');
    if (ok) {
        marking.id = null;
    }
}

async function reopen(stop) {
    await act(`stops/${stop.id}/reopen`, {}, 'The stop is back on the list.');
}

function startSettle() {
    error.value = '';
    notice.value = '';
    Object.assign(settle, { open: true, cash_handed: String(Number(run.value.cash || 0)), note: '', goods_back: true });
}

async function saveSettle() {
    const ok = await act(`runs/${props.id}/settle`, { cash_handed: settle.cash_handed, note: settle.note || null, goods_back: settle.goods_back }, 'Run settled.');
    if (ok) {
        settle.open = false;
        // A difference went on the rider's balance.
        loadBoot();
    }
}

function startFix(stop) {
    error.value = '';
    notice.value = '';
    marking.id = null;
    Object.assign(fixing, { id: stop.id, collected: String(Number(stop.collected || 0)), method: stop.method || 'cash', reference: '', note: '' });
}

async function saveFix() {
    const ok = await act(`stops/${fixing.id}/correct`, {
        collected: fixing.collected === '' ? 0 : fixing.collected,
        method: fixing.method,
        reference: fixing.method !== 'cash' ? (fixing.reference || null) : null,
        note: fixing.note,
    }, 'Payment corrected. The order payment was replaced.');
    if (ok) {
        fixing.id = null;
    }
}

function onAdded() {
    adding.value = false;
    notice.value = 'Orders added.';
    load();
}

const print = () => window.print();

onMounted(load);
</script>

<template>
    <div style="margin-top: 16px;">
        <button type="button" class="dsp-link dsp-noprint" @click="emit('back')">&larr; All runs</button>

        <p v-if="error" class="dsp-message dsp-message-bad">{{ error }}</p>
        <p v-if="notice" class="dsp-message dsp-message-ok dsp-noprint">{{ notice }}</p>
        <p v-if="!run && !error" class="dsp-muted">Loading...</p>

        <template v-if="run">
            <RunForm v-if="adding" :run-id="run.id" @saved="onAdded" @cancel="adding = false" />

            <template v-else>
                <div class="dsp-head dsp-noprint" style="margin-top: 12px;">
                    <h2 style="margin: 0; font-size: 18px;">
                        {{ run.number }}
                        <span class="dsp-badge" :class="RUN_BADGE[run.status]">{{ RUN_STATUS[run.status] }}</span>
                    </h2>
                    <div class="dsp-row">
                        <button type="button" class="dsp-btn" @click="print">Print load sheet</button>
                        <template v-if="manage && run.status === 'open'">
                            <button type="button" class="dsp-btn" @click="adding = true">Add orders</button>
                            <button type="button" class="dsp-btn dsp-btn-danger" :disabled="busy" @click="cancelRun">Cancel run</button>
                            <button type="button" class="dsp-btn dsp-btn-primary" :disabled="busy || !run.stops" @click="sendOut">Send out</button>
                        </template>
                        <template v-if="manage && run.status === 'out' && !settle.open && !handing.open">
                            <button v-if="untouched" type="button" class="dsp-btn" :disabled="busy" @click="recall">Call back</button>
                            <button v-if="run.pending > 0" type="button" class="dsp-btn" :disabled="busy" @click="startHandover">Hand over</button>
                        </template>
                        <button
                            v-if="manage && run.status === 'out' && !settle.open"
                            type="button"
                            class="dsp-btn dsp-btn-primary"
                            :disabled="run.pending > 0"
                            :title="run.pending > 0 ? 'Mark every stop first' : ''"
                            @click="startSettle"
                        >
                            Settle cash
                        </button>
                    </div>
                </div>

                <div class="dsp-tiles dsp-noprint">
                    <div class="dsp-tile"><span>Rider</span><strong>{{ run.rider }}</strong><small>{{ run.vehicle || 'No vehicle' }} · {{ run.date }}</small></div>
                    <div class="dsp-tile"><span>Stops</span><strong>{{ run.stops }}</strong><small>{{ run.delivered }} delivered, {{ run.failed + run.returned }} not, {{ run.pending }} left</small></div>
                    <div class="dsp-tile"><span>Still to collect</span><strong>{{ money(run.to_collect) }}</strong></div>
                    <div class="dsp-tile">
                        <span>Cash collected</span>
                        <strong>{{ money(run.cash) }}</strong>
                        <small v-if="notCash > 0">plus {{ money(notCash) }} by bank or cheque</small>
                    </div>
                    <div v-if="run.status === 'settled'" class="dsp-tile">
                        <span>Cash handed in</span>
                        <strong>{{ money(run.cash_handed) }}</strong>
                        <small v-if="Number(run.difference) !== 0" class="dsp-neg">
                            {{ Number(run.difference) < 0 ? 'Short by' : 'Over by' }} {{ money(Math.abs(Number(run.difference))) }}
                        </small>
                        <small v-else>Matches</small>
                    </div>
                </div>

                <p v-if="run.status === 'out' && manage && run.pending > 0" class="dsp-muted dsp-noprint" style="margin-top: 12px;">
                    Mark all {{ run.pending }} remaining stop(s) to settle the cash.
                </p>
                <p v-if="run.settle_note" class="dsp-muted" style="margin-top: 12px;">Settlement note: {{ run.settle_note }}</p>

                <form v-if="handing.open" class="dsp-card dsp-noprint" style="margin-top: 16px;" @submit.prevent="saveHandover">
                    <div class="dsp-head">
                        <h2>Hand {{ run.number }} over to another rider</h2>
                        <button type="button" class="dsp-btn dsp-btn-small" @click="handing.open = false">Cancel</button>
                    </div>
                    <p v-if="untouched">No stop is marked yet, so the whole run moves to the new rider.</p>
                    <p v-else>
                        {{ run.rider }} keeps this run with the {{ run.stops - run.pending }} stop(s) already marked, to settle that cash.
                        The {{ run.pending }} stop(s) still to deliver move to a new run for the new rider.
                    </p>
                    <p v-if="!otherRiders.length" class="dsp-neg" style="margin-top: 8px;">There is no other active rider. Add one under Riders and vehicles.</p>
                    <div class="dsp-grid" style="margin-top: 12px;">
                        <label class="dsp-field">
                            <span>New rider</span>
                            <select v-model="handing.rider_id" class="dsp-input" required>
                                <option value="" disabled>Choose a rider</option>
                                <option v-for="rider in otherRiders" :key="rider.id" :value="rider.id">{{ rider.name }}</option>
                            </select>
                        </label>
                        <label class="dsp-field">
                            <span>Vehicle</span>
                            <select v-model="handing.vehicle_id" class="dsp-input">
                                <option value="">No vehicle</option>
                                <option v-for="vehicle in activeVehicles" :key="vehicle.id" :value="vehicle.id">{{ vehicle.name }}{{ vehicle.plate ? ` (${vehicle.plate})` : '' }}</option>
                            </select>
                        </label>
                    </div>
                    <button type="submit" class="dsp-btn dsp-btn-primary" style="margin-top: 12px;" :disabled="busy || !handing.rider_id">Hand over</button>
                </form>

                <form v-if="settle.open" class="dsp-card dsp-noprint" style="margin-top: 16px;" @submit.prevent="saveSettle">
                    <div class="dsp-head">
                        <h2>Settle cash for {{ run.number }}</h2>
                        <button type="button" class="dsp-btn dsp-btn-small" @click="settle.open = false">Cancel</button>
                    </div>
                    <p>
                        The stops say {{ run.rider }} collected <strong>{{ money(run.cash) }}</strong> in cash.
                        <template v-if="notCash > 0">Another {{ money(notCash) }} was paid by bank transfer or cheque and is not counted here.</template>
                    </p>
                    <div class="dsp-grid" style="margin-top: 12px;">
                        <label class="dsp-field">
                            <span>Cash handed in</span>
                            <input v-model="settle.cash_handed" type="number" min="0" step="0.01" class="dsp-input dsp-num" required>
                        </label>
                        <label class="dsp-field">
                            <span>Note{{ Math.abs(difference) >= 0.005 ? ' (needed: the cash does not match)' : ' (optional)' }}</span>
                            <input v-model="settle.note" type="text" class="dsp-input" maxlength="500" :required="Math.abs(difference) >= 0.005">
                        </label>
                    </div>
                    <div v-if="waitingReturns.length" style="margin-top: 12px;">
                        <label style="display: flex; gap: 8px; align-items: center;">
                            <input v-model="settle.goods_back" type="checkbox" class="dsp-check">
                            <span>The goods not taken are back in the warehouse</span>
                        </label>
                        <p class="dsp-small" style="margin-top: 4px;">
                            {{ waitingReturns.map((stop) => `${stop.order?.number}: ${stop.refused}`).join('; ') }}.
                            {{ settle.goods_back
                                ? 'They go back into stock and their value comes off what each customer owes.'
                                : 'The returns stay waiting under Returns. The customers still show the full amount until someone receives them.' }}
                        </p>
                    </div>
                    <p v-if="Math.abs(difference) >= 0.005" class="dsp-neg" style="margin-top: 8px;">
                        {{ difference < 0 ? 'Short by' : 'Over by' }} {{ money(Math.abs(difference)) }}.
                        {{ difference < 0 ? `${run.rider} will owe this amount.` : `This amount will be owed to ${run.rider}.` }}
                        It goes on the rider's balance{{ store.accounts ? ' and is posted to Accounts (Employee advances)' : '' }}.
                    </p>
                    <button type="submit" class="dsp-btn dsp-btn-primary" style="margin-top: 12px;" :disabled="busy">Settle run</button>
                </form>

                <!-- Stops, as cards a rider can use on a phone. -->
                <div class="dsp-stops dsp-noprint" style="margin-top: 16px;">
                    <p v-if="!stops.length" class="dsp-muted">This run has no orders.</p>
                    <div v-for="(stop, index) in stops" :key="stop.id" class="dsp-stop">
                        <div class="dsp-stop-top">
                            <strong>{{ index + 1 }}. {{ stop.order?.customer || 'Order' }}</strong>
                            <span class="dsp-badge" :class="STOP_BADGE[stop.status]">{{ STOP_STATUS[stop.status] }}</span>
                        </div>
                        <p>{{ stop.order?.number }}<template v-if="stop.order?.phone"> · <a :href="`tel:${stop.order.phone}`" class="dsp-link">{{ stop.order.phone }}</a></template></p>
                        <p v-if="stop.order?.address" class="dsp-muted">{{ stop.order.address }}</p>
                        <p v-if="stop.order?.delivery_note && noting.stop !== stop.id" class="dsp-due">
                            Delivery note: {{ stop.order.delivery_note }}
                        </p>
                        <div v-if="stop.order?.address || stop.order?.phone" class="dsp-contact">
                            <a v-if="stop.order?.phone" :href="`tel:${stop.order.phone}`" class="dsp-btn">Call</a>
                            <a
                                v-if="stop.status === 'pending' && run.status === 'out' && waNumber(stop.order?.phone)"
                                :href="waUrl(stop.order.phone, onTheWayText(stop))"
                                target="_blank"
                                rel="noopener"
                                class="dsp-btn"
                                title="Opens WhatsApp with a ready message: your order is on the way"
                            >WhatsApp</a>
                            <a
                                v-if="stop.status === 'delivered' && waNumber(stop.order?.phone)"
                                :href="waUrl(stop.order.phone, receiptText(stop))"
                                target="_blank"
                                rel="noopener"
                                class="dsp-btn"
                                title="Opens WhatsApp with the delivery receipt ready to send"
                            >Send receipt</a>
                            <a v-if="stop.order?.address" :href="mapUrl(stop.order.address)" target="_blank" rel="noopener" class="dsp-btn">Map</a>
                        </div>
                        <form v-if="noting.stop === stop.id" style="margin-top: 10px;" @submit.prevent="saveNote(stop)">
                            <label class="dsp-field">
                                <span>Delivery note for {{ stop.order?.customer }} (shown on every delivery)</span>
                                <input v-model="noting.text" type="text" class="dsp-input" maxlength="500" placeholder="Back gate, after 2 pm, ask for Imran">
                            </label>
                            <div class="dsp-row" style="margin-top: 8px;">
                                <button type="submit" class="dsp-btn dsp-btn-small dsp-btn-primary" :disabled="busy">Save note</button>
                                <button type="button" class="dsp-btn dsp-btn-small" @click="noting.stop = null">Cancel</button>
                            </div>
                        </form>
                        <p v-else-if="stop.order?.customer_id && (manage || canMark)" class="dsp-small">
                            <button type="button" class="dsp-link" @click="startNote(stop)">
                                {{ stop.order.delivery_note ? 'Change delivery note' : 'Add a delivery note for this customer' }}
                            </button>
                        </p>
                        <p class="dsp-muted dsp-small">
                            <template v-for="(item, i) in stop.order?.items || []" :key="i">{{ i ? ', ' : '' }}{{ item.quantity }} x {{ item.name }}</template>
                        </p>
                        <p v-if="stop.status === 'pending'" class="dsp-due">To collect: {{ money(stop.order?.due) }}</p>
                        <p v-else-if="stop.status === 'delivered'" class="dsp-due">
                            Collected: {{ money(stop.collected) }}<template v-if="Number(stop.collected) > 0 && stop.method !== 'cash'"> ({{ METHODS[stop.method] || stop.method }})</template>
                        </p>
                        <p v-if="stop.refused" class="dsp-neg">
                            Not taken: {{ stop.refused }}.
                            <template v-if="stop.return?.waiting">Worth {{ money(stop.return.value) }}: it comes off what the customer owes when the goods are back (return {{ stop.return.number }}).</template>
                            <template v-else-if="stop.return?.rejected">Return {{ stop.return.number }} was rejected: the customer still owes for these goods.</template>
                            <template v-else-if="stop.return">Back in stock. {{ money(stop.return.value) }} taken off what the customer owes (return {{ stop.return.number }}).</template>
                        </p>
                        <p v-if="stop.received_by" class="dsp-muted">Received by: {{ stop.received_by }}</p>
                        <p v-if="stop.signed" class="dsp-small">
                            <button type="button" class="dsp-link" @click="showSignature(stop)">{{ signatures[stop.id] ? 'Hide signature' : 'Show signature' }}</button>
                        </p>
                        <img v-if="signatures[stop.id]" :src="signatures[stop.id]" :alt="`Signature of ${stop.received_by || 'the receiver'}`" class="dsp-sign-image">
                        <p v-if="stop.note" class="dsp-muted">Note: {{ stop.note }}</p>
                        <p v-if="stop.lat !== null && stop.lat !== undefined" class="dsp-small">
                            <a :href="pinUrl(stop)" target="_blank" rel="noopener" class="dsp-link">Where it was marked</a>
                        </p>

                        <form v-if="marking.id === stop.id" style="margin-top: 12px;" @submit.prevent="saveMark">
                            <div class="dsp-grid">
                                <label v-if="marking.status === 'delivered'" class="dsp-field">
                                    <span>Amount collected</span>
                                    <input v-model="marking.collected" type="number" min="0" step="0.01" inputmode="decimal" class="dsp-input dsp-num">
                                    <span class="dsp-row" style="gap: 6px; margin-top: 6px;">
                                        <button type="button" class="dsp-btn dsp-btn-small" @click="marking.collected = String(Number(stop.order?.due || 0))">Full amount</button>
                                        <button type="button" class="dsp-btn dsp-btn-small" @click="marking.collected = '0'">Nothing now</button>
                                    </span>
                                </label>
                                <label v-if="marking.status === 'delivered'" class="dsp-field">
                                    <span>Paid by</span>
                                    <select v-model="marking.method" class="dsp-input">
                                        <option v-for="(label, key) in METHODS" :key="key" :value="key">{{ label }}</option>
                                    </select>
                                </label>
                                <label v-if="marking.status === 'delivered' && marking.method !== 'cash'" class="dsp-field">
                                    <span>{{ marking.method === 'cheque' ? 'Cheque number' : 'Transfer reference' }} (optional)</span>
                                    <input v-model="marking.reference" type="text" class="dsp-input" maxlength="100">
                                </label>
                                <label v-if="marking.status === 'delivered'" class="dsp-field">
                                    <span>Received by (name, optional)</span>
                                    <input v-model="marking.received_by" type="text" class="dsp-input" maxlength="120" autocomplete="off">
                                </label>
                                <label class="dsp-field">
                                    <span>{{ marking.status === 'delivered' ? 'Note (optional)' : 'Why was it not delivered?' }}</span>
                                    <input v-model="marking.note" type="text" class="dsp-input" maxlength="500" :required="marking.status !== 'delivered'">
                                </label>
                            </div>
                            <template v-if="marking.status === 'delivered'">
                                <div class="dsp-field" style="margin-top: 12px;">
                                    <span>Receiver's signature (optional)</span>
                                    <SignaturePad v-model="marking.signature" />
                                </div>
                                <label style="display: flex; gap: 8px; align-items: center; margin-top: 12px; min-height: 44px; cursor: pointer;">
                                    <input v-model="marking.partial" type="checkbox" class="dsp-check">
                                    <span>The customer did not take everything</span>
                                </label>
                                <div v-if="marking.partial" style="margin-top: 8px;">
                                    <p class="dsp-muted dsp-small">How many of each were NOT taken? Change the amount collected to what was really paid.</p>
                                    <div class="dsp-grid" style="margin-top: 8px;">
                                        <label v-for="item in stop.order?.items || []" :key="item.id" class="dsp-field">
                                            <span>{{ item.name }} (of {{ item.quantity }})</span>
                                            <input v-model="marking.refused[item.id]" type="number" min="0" :max="item.quantity" step="1" inputmode="numeric" class="dsp-input dsp-num" placeholder="0">
                                        </label>
                                    </div>
                                </div>
                                <p v-if="marking.method !== 'cash'" class="dsp-muted dsp-small" style="margin-top: 8px;">
                                    This amount is recorded on the order but is not counted in the cash you hand in.
                                </p>
                            </template>
                            <p v-if="marking.status === 'returned'" class="dsp-muted dsp-small" style="margin-top: 8px;">
                                The goods came back. Record the return under Returns so the stock goes back on the shelf.
                            </p>
                            <div class="dsp-stop-actions">
                                <button type="submit" class="dsp-btn dsp-btn-primary" :disabled="busy">
                                    {{ marking.status === 'delivered' ? 'Confirm delivered' : marking.status === 'failed' ? 'Confirm not delivered' : 'Confirm returned' }}
                                </button>
                                <button type="button" class="dsp-btn" @click="marking.id = null">Back</button>
                            </div>
                        </form>

                        <form v-else-if="fixing.id === stop.id" style="margin-top: 12px;" @submit.prevent="saveFix">
                            <div class="dsp-grid">
                                <label class="dsp-field">
                                    <span>Amount really collected</span>
                                    <input v-model="fixing.collected" type="number" min="0" step="0.01" inputmode="decimal" class="dsp-input dsp-num" required>
                                </label>
                                <label class="dsp-field">
                                    <span>Paid by</span>
                                    <select v-model="fixing.method" class="dsp-input">
                                        <option v-for="(label, key) in METHODS" :key="key" :value="key">{{ label }}</option>
                                    </select>
                                </label>
                                <label v-if="fixing.method !== 'cash'" class="dsp-field">
                                    <span>{{ fixing.method === 'cheque' ? 'Cheque number' : 'Transfer reference' }} (optional)</span>
                                    <input v-model="fixing.reference" type="text" class="dsp-input" maxlength="100">
                                </label>
                                <label class="dsp-field">
                                    <span>Why is it being corrected?</span>
                                    <input v-model="fixing.note" type="text" class="dsp-input" maxlength="500" required>
                                </label>
                            </div>
                            <p class="dsp-muted dsp-small" style="margin-top: 8px;">
                                The payment recorded on the order is voided and the right amount is recorded in its place.
                            </p>
                            <div class="dsp-stop-actions">
                                <button type="submit" class="dsp-btn dsp-btn-primary" :disabled="busy">Save correction</button>
                                <button type="button" class="dsp-btn" @click="fixing.id = null">Back</button>
                            </div>
                        </form>

                        <div v-else-if="stop.status === 'pending' && canMark" class="dsp-stop-actions">
                            <button type="button" class="dsp-btn dsp-btn-primary" @click="startMark(stop, 'delivered')">Delivered</button>
                            <button type="button" class="dsp-btn" @click="startMark(stop, 'failed')">Not delivered</button>
                            <button type="button" class="dsp-btn" @click="startMark(stop, 'returned')">Returned</button>
                            <button v-if="index > 0" type="button" class="dsp-btn" style="flex: 0 0 44px;" :disabled="busy" :aria-label="`Move ${stop.order?.customer || 'stop'} up`" title="Move up" @click="move(stop, 'up')">&uarr;</button>
                            <button v-if="index < stops.length - 1" type="button" class="dsp-btn" style="flex: 0 0 44px;" :disabled="busy" :aria-label="`Move ${stop.order?.customer || 'stop'} down`" title="Move down" @click="move(stop, 'down')">&darr;</button>
                        </div>
                        <div v-else-if="manage && run.status === 'open'" class="dsp-stop-actions">
                            <button type="button" class="dsp-btn dsp-btn-small" style="flex: 0 0 auto; height: 30px;" :disabled="busy" @click="removeStop(stop)">Take off the run</button>
                            <button v-if="index > 0" type="button" class="dsp-btn dsp-btn-small" style="flex: 0 0 auto; height: 30px;" :disabled="busy" :aria-label="`Move ${stop.order?.customer || 'stop'} up`" title="Move up" @click="move(stop, 'up')">&uarr;</button>
                            <button v-if="index < stops.length - 1" type="button" class="dsp-btn dsp-btn-small" style="flex: 0 0 auto; height: 30px;" :disabled="busy" :aria-label="`Move ${stop.order?.customer || 'stop'} down`" title="Move down" @click="move(stop, 'down')">&darr;</button>
                        </div>
                        <div v-else-if="manage && run.status === 'out' && stop.status === 'delivered'" class="dsp-stop-actions">
                            <button type="button" class="dsp-btn dsp-btn-small" style="flex: 0 0 auto; height: 30px;" :disabled="busy" @click="startFix(stop)">Wrong amount or method: correct it</button>
                        </div>
                        <div v-else-if="manage && run.status === 'out' && ['failed', 'returned'].includes(stop.status)" class="dsp-stop-actions">
                            <button type="button" class="dsp-btn dsp-btn-small" style="flex: 0 0 auto; height: 30px;" :disabled="busy" @click="reopen(stop)">Marked by mistake: put back</button>
                        </div>
                    </div>
                </div>

                <!-- The load sheet: only this prints. -->
                <div class="dsp-card dsp-print dsp-sheet" style="margin-top: 16px;">
                    <PrintBrand />
                    <h2>Load sheet {{ run.number }}</h2>
                    <p>
                        {{ store.organization }} · {{ run.date }} · Rider: {{ run.rider }}<template v-if="run.vehicle"> · Vehicle: {{ run.vehicle }}</template>
                    </p>
                    <p v-if="run.notes">Note: {{ run.notes }}</p>
                    <div class="dsp-table-wrap" style="margin-top: 12px;">
                        <table class="dsp-table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Order</th>
                                    <th>Customer</th>
                                    <th>Address</th>
                                    <th>Items</th>
                                    <th class="dsp-num">To collect</th>
                                    <th>Received by (sign)</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="(stop, index) in stops" :key="stop.id">
                                    <td>{{ index + 1 }}</td>
                                    <td>{{ stop.order?.number }}</td>
                                    <td>{{ stop.order?.customer }}<div v-if="stop.order?.phone" class="dsp-small">{{ stop.order.phone }}</div></td>
                                    <td>{{ stop.order?.address || '' }}</td>
                                    <td>
                                        <div v-for="(item, i) in stop.order?.items || []" :key="i">{{ item.quantity }} x {{ item.name }}</div>
                                    </td>
                                    <td class="dsp-num">{{ money(stop.status === 'delivered' ? stop.collected : stop.order?.due) }}</td>
                                    <td style="min-width: 120px;"></td>
                                </tr>
                            </tbody>
                            <tfoot>
                                <tr>
                                    <td colspan="5">{{ stops.length }} order(s)</td>
                                    <td class="dsp-num">{{ money(Number(run.to_collect) + Number(run.collected)) }}</td>
                                    <td></td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                    <div class="dsp-sheet-foot">
                        <span>Loaded by</span>
                        <span>Rider</span>
                        <span>Cash received by</span>
                    </div>
                    <PrintBrand part="bottom" />
                </div>
            </template>
        </template>
    </div>
</template>
