<script setup>
/**
 * One run: its stops, the load sheet, marking each stop and settling the
 * cash. The stop cards are laid out for a phone, because the rider uses them
 * at the customer's door.
 */
import { computed, onMounted, reactive, ref } from 'vue';
import { confirmBox, get, loadBoot, money, post, RUN_BADGE, RUN_STATUS, STOP_BADGE, STOP_STATUS, store } from '../store.js';
import RunForm from './RunForm.vue';

const props = defineProps({ id: { type: Number, required: true } });
const emit = defineEmits(['back']);

const run = ref(null);
const stops = ref([]);
const error = ref('');
const notice = ref('');
const adding = ref(false);
const busy = ref(false);

// The stop being marked, and what the rider enters for it.
const marking = reactive({ id: null, status: 'delivered', collected: '', note: '' });
const settle = reactive({ open: false, cash_handed: '', note: '' });
// A delivered stop whose cash was typed wrong.
const fixing = reactive({ id: null, collected: '', note: '' });

const manage = computed(() => store.can.manage);
const canMark = computed(() => run.value?.status === 'out' && (store.can.manage || store.can.deliver));
const difference = computed(() => Number(settle.cash_handed || 0) - Number(run.value?.collected || 0));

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
    notice.value = done;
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
        note: '',
    });
}

async function saveMark() {
    const ok = await act(`stops/${marking.id}/result`, {
        status: marking.status,
        collected: marking.status === 'delivered' ? (marking.collected === '' ? 0 : marking.collected) : null,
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
    Object.assign(settle, { open: true, cash_handed: String(Number(run.value.collected || 0)), note: '' });
}

async function saveSettle() {
    const ok = await act(`runs/${props.id}/settle`, { cash_handed: settle.cash_handed, note: settle.note || null }, 'Run settled.');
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
    Object.assign(fixing, { id: stop.id, collected: String(Number(stop.collected || 0)), note: '' });
}

async function saveFix() {
    const ok = await act(`stops/${fixing.id}/correct`, { collected: fixing.collected === '' ? 0 : fixing.collected, note: fixing.note }, 'Cash corrected. The order payment was replaced.');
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
                    <div class="dsp-tile"><span>Cash collected</span><strong>{{ money(run.collected) }}</strong></div>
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

                <form v-if="settle.open" class="dsp-card dsp-noprint" style="margin-top: 16px;" @submit.prevent="saveSettle">
                    <div class="dsp-head">
                        <h2>Settle cash for {{ run.number }}</h2>
                        <button type="button" class="dsp-btn dsp-btn-small" @click="settle.open = false">Cancel</button>
                    </div>
                    <p>The stops say {{ run.rider }} collected <strong>{{ money(run.collected) }}</strong>.</p>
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
                        <p class="dsp-muted dsp-small">
                            <template v-for="(item, i) in stop.order?.items || []" :key="i">{{ i ? ', ' : '' }}{{ item.quantity }} x {{ item.name }}</template>
                        </p>
                        <p v-if="stop.status === 'pending'" class="dsp-due">To collect: {{ money(stop.order?.due) }}</p>
                        <p v-else-if="stop.status === 'delivered'" class="dsp-due">Collected: {{ money(stop.collected) }}</p>
                        <p v-if="stop.note" class="dsp-muted">Note: {{ stop.note }}</p>

                        <form v-if="marking.id === stop.id" style="margin-top: 12px;" @submit.prevent="saveMark">
                            <div class="dsp-grid">
                                <label v-if="marking.status === 'delivered'" class="dsp-field">
                                    <span>Cash collected</span>
                                    <input v-model="marking.collected" type="number" min="0" step="0.01" inputmode="decimal" class="dsp-input dsp-num">
                                </label>
                                <label class="dsp-field">
                                    <span>{{ marking.status === 'delivered' ? 'Note (optional)' : 'Why was it not delivered?' }}</span>
                                    <input v-model="marking.note" type="text" class="dsp-input" maxlength="500" :required="marking.status !== 'delivered'">
                                </label>
                            </div>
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
                                    <span>Cash really collected</span>
                                    <input v-model="fixing.collected" type="number" min="0" step="0.01" inputmode="decimal" class="dsp-input dsp-num" required>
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
                        </div>
                        <div v-else-if="manage && run.status === 'open'" class="dsp-stop-actions">
                            <button type="button" class="dsp-btn dsp-btn-small" style="flex: 0 0 auto; height: 30px;" :disabled="busy" @click="removeStop(stop)">Take off the run</button>
                        </div>
                        <div v-else-if="manage && run.status === 'out' && stop.status === 'delivered'" class="dsp-stop-actions">
                            <button type="button" class="dsp-btn dsp-btn-small" style="flex: 0 0 auto; height: 30px;" :disabled="busy" @click="startFix(stop)">Wrong cash: correct it</button>
                        </div>
                        <div v-else-if="manage && run.status === 'out' && ['failed', 'returned'].includes(stop.status)" class="dsp-stop-actions">
                            <button type="button" class="dsp-btn dsp-btn-small" style="flex: 0 0 auto; height: 30px;" :disabled="busy" @click="reopen(stop)">Marked by mistake: put back</button>
                        </div>
                    </div>
                </div>

                <!-- The load sheet: only this prints. -->
                <div class="dsp-card dsp-print dsp-sheet" style="margin-top: 16px;">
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
                </div>
            </template>
        </template>
    </div>
</template>
