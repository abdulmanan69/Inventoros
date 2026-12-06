<script setup>
/**
 * Scan station: one screen driven by a scanner or the keyboard.
 * The scan field keeps focus. Enter confirms, Esc clears, F8 undoes, F9
 * finishes, Alt+1..6 switches mode. Command barcodes do the same by scan.
 */
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue';

const {
    layouts: { AppLayout },
    ui: { PageHeader, BarcodeScannerModal },
    Inertia: { Head },
} = window.Inventoros;
const plugin = window.Inventoros.plugin('scan-station');
const t = (key, params) => plugin.i18n.t(key, params);

const props = defineProps({
    title: { type: String, default: '' },
    lookupUrl: { type: String, required: true },
    urls: { type: Object, default: () => ({}) },
    can: { type: Object, default: () => ({}) },
    adjustmentTypes: { type: Array, default: () => ['correction'] },
});

const MODES = ['lookup', 'move', 'adjust', 'receive', 'count', 'pick'];
const allowed = (name) => name === 'lookup'
    || (name === 'receive' ? Boolean(props.can.receive || props.can.blindReceive) : Boolean(props.can[name]));
const modes = computed(() => MODES.map((name, index) => ({ name, number: index + 1, allowed: allowed(name) })));

const mode = ref('lookup');
const code = ref('');
const input = ref(null);
const loading = ref(false);
const result = ref(null);
const message = ref(null);
const scans = ref([]);
const activity = ref([]);
const showCamera = ref(false);
const lastAction = ref(null);

const move = reactive({ item: null, from: null, to: null });
const adjust = reactive({ item: null, location: undefined, type: props.adjustmentTypes[0] || 'correction' });
const receive = reactive({ blind: !props.can.receive, po: null, lines: [], location: null, last: null, item: null, bin: null });
const count = reactive({ audits: [], loaded: false, audit: null, location: null, item: null });
const pick = reactive({ order: null, lines: [], last: null });

const focus = () => nextTick(() => input.value?.focus());
const say = (kind, text) => { message.value = { kind, text }; };
const label = (entry) => (entry ? entry.code || entry.name : '');
const itemLabel = (item) => (item ? [item.sku, item.name].filter(Boolean).join(' - ') : '');

const csrf = () => document.querySelector('meta[name="csrf-token"]')?.getAttribute('content')
    || decodeURIComponent((document.cookie.match(/XSRF-TOKEN=([^;]+)/) || [])[1] || '');

const post = async (url, body) => {
    const token = csrf();
    try {
        const response = await fetch(url, {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
                'X-XSRF-TOKEN': token,
                'X-CSRF-TOKEN': token,
            },
            body: JSON.stringify(body || {}),
        });
        let data = null;
        try { data = await response.json(); } catch { data = null; }
        if (response.ok) return { ok: true, data };
        const first = data?.errors ? Object.values(data.errors)[0]?.[0] : null;
        return { ok: false, error: response.status === 403 ? t('forbidden') : (first || data?.message || t('failed')) };
    } catch {
        return { ok: false, error: t('failed') };
    }
};

const loadActivity = async () => {
    if (!props.urls.history) return;
    const response = await post(props.urls.history);
    if (response.ok) activity.value = response.data.history || [];
};

const resolve = async (scanned) => {
    const response = await post(props.lookupUrl, { code: scanned });
    if (!response.ok) { say('bad', response.error); return null; }
    if (!response.data.found) { say('bad', t('notFound', { code: scanned })); return null; }
    return response.data;
};

const asItem = (data) => {
    if (data.type !== 'product') { say('bad', t('needItem')); return null; }
    if (data.product.has_variants) { say('bad', t('hasVariants')); return null; }
    return { ...data.product, locations: data.locations };
};
const asLocation = (data) => {
    if (data.type !== 'location') { say('bad', t('needLocation')); return null; }
    return data.location;
};
const wholeNumber = (text, { signed = false, zero = false } = {}) => {
    if (!/^[+-]?\d{1,8}$/.test(text)) return null;
    const value = parseInt(text, 10);
    if (!signed && value < 0) return null;
    if (!zero && value === 0) return null;
    return value;
};

/* What the station is waiting for. */
const step = computed(() => {
    switch (mode.value) {
        case 'move': return !move.item ? 'item' : !move.from ? 'from' : !move.to ? 'to' : 'quantity';
        case 'adjust': return !adjust.item ? 'item' : adjust.location === undefined ? 'locationOptional' : 'signedQuantity';
        case 'receive':
            if (receive.blind) return !receive.item ? 'item' : !receive.bin ? 'location' : 'quantity';
            return receive.po ? 'receiveItem' : 'po';
        case 'count': return !count.audit ? 'audit' : !count.item ? 'countItem' : 'counted';
        case 'pick': return pick.order ? 'pickItem' : 'order';
        default: return 'any';
    }
});
const prompt = computed(() => t(`prompt.${step.value}`));

const pickUnits = computed(() => pick.lines.reduce((sum, line) => sum + line.scanned, 0));
const pickDone = computed(() => pick.lines.length > 0 && pick.lines.every((line) => line.scanned >= line.quantity));
const receiveUnits = computed(() => receive.lines.reduce((sum, line) => sum + line.scanned, 0));

const resetMode = (name = mode.value) => {
    if (name === 'move') Object.assign(move, { item: null, from: null, to: null });
    if (name === 'adjust') Object.assign(adjust, { item: null, location: undefined });
    if (name === 'receive') Object.assign(receive, { po: null, lines: [], location: null, last: null, item: null, bin: null });
    if (name === 'count') Object.assign(count, { location: null, item: null });
    if (name === 'pick') Object.assign(pick, { order: null, lines: [], last: null });
    if (name === 'lookup') result.value = null;
};

const loadAudits = async () => {
    const response = await post(props.urls.audits);
    count.loaded = true;
    if (!response.ok) return say('bad', response.error);
    count.audits = response.data.audits || [];
    if (count.audits.length === 1) count.audit = count.audits[0];
    return null;
};

const setMode = (name) => {
    if (!MODES.includes(name)) return null;
    if (!allowed(name)) return say('bad', t('forbidden'));
    mode.value = name;
    message.value = null;
    if (name === 'count' && !count.loaded) loadAudits();
    return focus();
};

/* Lines of a purchase order or an order: match a scan to a line. */
const matchLine = async (lines, scanned, open) => {
    const needle = scanned.toLowerCase();
    let matches = lines.filter((line) => line.codes.includes(needle));
    if (!matches.length) {
        const data = await resolve(scanned);
        if (!data) return { data: null, line: null, known: false };
        if (data.type !== 'product') return { data, line: null, known: false };
        matches = lines.filter((line) => line.product_id === data.product.id
            && (line.variant_id || null) === (data.product.variant_id || null));
        if (!matches.length) return { data, line: null, known: false };
    }
    return { data: null, line: matches.find(open) || null, known: true };
};

const handlers = {
    async lookup(scanned) {
        const response = await post(props.lookupUrl, { code: scanned });
        if (!response.ok) { result.value = null; return say('bad', response.error); }
        const data = response.data;
        result.value = data;
        scans.value = [{
            code: scanned,
            found: data.found,
            label: data.found ? (data.type === 'product' ? data.product.name : data.location.name) : '',
            at: new Date().toLocaleTimeString(),
        }, ...scans.value].slice(0, 8);
        return null;
    },

    async move(scanned) {
        if (step.value === 'quantity') {
            const quantity = wholeNumber(scanned);
            if (!quantity) return say('bad', t('needQuantity'));
            const body = { product_id: move.item.id, variant_id: move.item.variant_id, from_location_id: move.from.id, to_location_id: move.to.id, quantity };
            const response = await post(props.urls.move, body);
            if (!response.ok) return say('bad', response.error);
            const text = t('moved', { quantity, item: move.item.sku, from: label(move.from), to: label(move.to) });
            say('ok', response.data.pending ? t('sentForApproval', { reference: response.data.reference }) : text);
            lastAction.value = response.data.pending ? null : {
                url: props.urls.move,
                body: { ...body, from_location_id: move.to.id, to_location_id: move.from.id },
                text,
            };
            resetMode();
            return loadActivity();
        }
        const data = await resolve(scanned);
        if (!data) return null;
        if (step.value === 'item') {
            const item = asItem(data);
            if (item) { move.item = item; message.value = null; }
            return null;
        }
        const location = asLocation(data);
        if (!location) return null;
        if (step.value === 'from') move.from = location;
        else if (location.id === move.from.id) return say('bad', t('sameLocation'));
        else move.to = location;
        message.value = null;
        return null;
    },

    async adjust(scanned) {
        if (step.value === 'signedQuantity') {
            const quantity = wholeNumber(scanned, { signed: true });
            if (!quantity) return say('bad', t('needSignedQuantity'));
            const body = { product_id: adjust.item.id, variant_id: adjust.item.variant_id, location_id: adjust.location?.id || null, quantity, type: adjust.type };
            const response = await post(props.urls.adjust, body);
            if (!response.ok) return say('bad', response.error);
            const text = t('adjusted', { quantity: quantity > 0 ? `+${quantity}` : quantity, item: adjust.item.sku, stock: response.data.product.stock });
            say('ok', response.data.pending ? t('adjustmentForApproval') : text);
            lastAction.value = response.data.pending ? null : {
                url: props.urls.adjust,
                body: { ...body, quantity: -quantity, type: 'correction', reason: 'Undo at scan station' },
                text,
            };
            resetMode();
            return loadActivity();
        }
        const data = await resolve(scanned);
        if (!data) return null;
        if (step.value === 'item') {
            const item = asItem(data);
            if (item) { adjust.item = item; message.value = null; }
            return null;
        }
        const location = asLocation(data);
        if (location) { adjust.location = location; message.value = null; }
        return null;
    },

    async receive(scanned) {
        if (receive.blind) {
            if (step.value === 'quantity') {
                const quantity = wholeNumber(scanned);
                if (!quantity) return say('bad', t('needQuantity'));
                const body = { product_id: receive.item.id, variant_id: receive.item.variant_id, location_id: receive.bin.id, quantity, type: 'receipt' };
                const response = await post(props.urls.adjust, body);
                if (!response.ok) return say('bad', response.error);
                const text = t('received', { quantity, item: receive.item.sku, location: label(receive.bin) });
                say('ok', response.data.pending ? t('adjustmentForApproval') : text);
                lastAction.value = response.data.pending ? null : {
                    url: props.urls.adjust,
                    body: { ...body, quantity: -quantity, type: 'correction', reason: 'Undo at scan station' },
                    text,
                };
                // Keep the location: the next carton usually goes to the same place.
                receive.item = null;
                return loadActivity();
            }
            const data = await resolve(scanned);
            if (!data) return null;
            if (data.type === 'location') { receive.bin = data.location; message.value = null; return null; }
            const item = asItem(data);
            if (item) { receive.item = item; message.value = null; }
            return null;
        }

        if (!receive.po) {
            const response = await post(props.urls.po, { code: scanned });
            if (!response.ok) return say('bad', response.error);
            if (!response.data.found) return say('bad', t('poNotFound', { code: scanned }));
            if (!response.data.purchase_order.can_receive) return say('bad', t('poClosed', { number: response.data.purchase_order.number }));
            receive.po = response.data.purchase_order;
            receive.lines = response.data.lines.map((line) => ({ ...line, scanned: 0 }));
            message.value = null;
            return null;
        }

        const found = await matchLine(receive.lines, scanned, (line) => line.scanned < line.remaining);
        if (found.data?.type === 'location') {
            receive.location = found.data.location;
            return say('info', t('receivingInto', { location: label(receive.location) }));
        }
        if (!found.known) return found.data ? say('bad', t('notOnPo')) : null;
        if (!found.line) return say('bad', t('lineFull'));
        found.line.scanned += 1;
        receive.last = found.line;
        return say('ok', t('lineProgress', { item: found.line.sku, done: found.line.scanned, of: found.line.remaining }));
    },

    async count(scanned) {
        if (!count.audit) {
            const needle = scanned.toLowerCase();
            const audit = count.audits.find((entry) => String(entry.number).toLowerCase() === needle);
            if (!audit) return say('bad', t('auditNotFound'));
            count.audit = audit;
            message.value = null;
            return null;
        }
        if (count.item) {
            const quantity = wholeNumber(scanned, { zero: true });
            if (quantity === null) return say('bad', t('needCount'));
            const response = await post(props.urls.count, { audit_id: count.audit.id, item_id: count.item.id, quantity });
            if (!response.ok) return say('bad', response.error);
            say('ok', t('counted', { quantity, item: count.item.sku }));
            count.item = null;
            return loadActivity();
        }
        const response = await post(props.urls['count-find'], { audit_id: count.audit.id, code: scanned, location_id: count.location?.id || null });
        if (!response.ok) return say('bad', response.error);
        const data = response.data;
        if (data.location) { count.location = data.location; return say('info', t('countingAt', { location: label(data.location) })); }
        if (!data.found) return say('bad', t('notInAudit'));
        if (data.ambiguous) return say('bad', t('scanLocationFirst'));
        count.item = data.items[0];
        message.value = null;
        return null;
    },

    async pick(scanned) {
        if (!pick.order) {
            const response = await post(props.urls.order, { code: scanned });
            if (!response.ok) return say('bad', response.error);
            if (!response.data.found) return say('bad', t('orderNotFound', { code: scanned }));
            pick.order = response.data.order;
            pick.lines = response.data.lines.map((line) => ({ ...line, scanned: 0 }));
            message.value = null;
            return null;
        }
        const found = await matchLine(pick.lines, scanned, (line) => line.scanned < line.quantity);
        if (!found.known) return found.data ? say('bad', t('notOnOrder')) : null;
        if (!found.line) return say('bad', t('lineFull'));
        found.line.scanned += 1;
        pick.last = found.line;
        return pickDone.value
            ? say('ok', t('orderComplete'))
            : say('info', t('lineProgress', { item: found.line.sku, done: found.line.scanned, of: found.line.quantity }));
    },
};

const finish = async () => {
    if (loading.value) return null;
    if (mode.value === 'receive' && !receive.blind && receive.po) {
        if (!receiveUnits.value) return say('bad', t('nothingScanned'));
        loading.value = true;
        const quantity = receiveUnits.value;
        const number = receive.po.number;
        const response = await post(props.urls.receive, {
            purchase_order_id: receive.po.id,
            location_id: receive.location?.id || null,
            items: receive.lines.filter((line) => line.scanned > 0).map((line) => ({ id: line.id, quantity: line.scanned })),
        });
        loading.value = false;
        if (!response.ok) return say('bad', response.error);
        say('ok', t('poReceived', { quantity, number }));
        lastAction.value = null;
        resetMode();
        loadActivity();
    } else if (mode.value === 'pick' && pick.order) {
        if (!pickUnits.value) return say('bad', t('nothingScanned'));
        loading.value = true;
        const complete = pickDone.value;
        const number = pick.order.number;
        const response = await post(props.urls['order-done'], { order_id: pick.order.id, units: pickUnits.value, complete });
        loading.value = false;
        if (!response.ok) return say('bad', response.error);
        say('ok', t(complete ? 'orderChecked' : 'orderPartly', { number }));
        resetMode();
        loadActivity();
    } else {
        say('info', t('nothingToFinish'));
    }
    return focus();
};

const undo = async () => {
    if (loading.value) return null;
    const back = () => { message.value = null; return focus(); };
    if (mode.value === 'move' && move.item) {
        if (move.to) move.to = null; else if (move.from) move.from = null; else move.item = null;
        return back();
    }
    if (mode.value === 'adjust' && adjust.item) {
        if (adjust.location !== undefined) adjust.location = undefined; else adjust.item = null;
        return back();
    }
    if (mode.value === 'receive' && receive.blind && (receive.item || receive.bin)) {
        if (receive.item) receive.item = null; else receive.bin = null;
        return back();
    }
    if (mode.value === 'receive' && receive.last?.scanned > 0) { receive.last.scanned -= 1; return back(); }
    if (mode.value === 'pick' && pick.last?.scanned > 0) { pick.last.scanned -= 1; return back(); }
    if (mode.value === 'count' && count.item) { count.item = null; return back(); }
    if (!lastAction.value) { say('info', t('nothingToUndo')); return focus(); }
    loading.value = true;
    const action = lastAction.value;
    const response = await post(action.url, action.body);
    loading.value = false;
    if (!response.ok) say('bad', response.error);
    else { lastAction.value = null; say('ok', t('undone', { text: action.text })); loadActivity(); }
    return focus();
};

const clear = () => {
    code.value = '';
    message.value = null;
    resetMode();
    focus();
};

const command = (scanned) => {
    const value = scanned.toUpperCase();
    if (!value.startsWith('SS:')) return false;
    if (value === 'SS:FINISH') finish();
    else if (value === 'SS:UNDO') undo();
    else if (value === 'SS:CLEAR') clear();
    else if (/^SS:MODE:[1-6]$/.test(value)) setMode(MODES[Number(value.slice(-1)) - 1]);
    else say('bad', t('unknownCommand'));
    return true;
};

/* "*5" sets the quantity of the line scanned last. */
const multiplier = (scanned) => {
    const match = /^[*x](\d{1,6})$/i.exec(scanned);
    if (!match) return false;
    const line = mode.value === 'pick' ? pick.last : (mode.value === 'receive' && !receive.blind ? receive.last : null);
    if (!line) return false;
    const limit = mode.value === 'pick' ? line.quantity : line.remaining;
    line.scanned = Math.min(limit, parseInt(match[1], 10));
    say('ok', t('lineProgress', { item: line.sku, done: line.scanned, of: limit }));
    return true;
};

const submit = async (value = code.value) => {
    const scanned = String(value || '').trim();
    if (loading.value) return;
    code.value = '';
    if (!scanned) {
        // Enter on an empty box skips the optional location of an adjustment.
        if (step.value === 'locationOptional') { adjust.location = null; message.value = null; }
        return;
    }
    if (command(scanned) || multiplier(scanned)) return;
    loading.value = true;
    try {
        await handlers[mode.value](scanned);
    } finally {
        loading.value = false;
        focus();
    }
};

const onCamera = (value) => {
    showCamera.value = false;
    submit(value);
};

const setBlind = (blind) => {
    if (receive.blind === blind || !props.can.receive || !props.can.blindReceive) return;
    resetMode('receive');
    receive.blind = blind;
    message.value = null;
    focus();
};

const setType = (type) => { adjust.type = type; focus(); };
const chooseAudit = (audit) => { Object.assign(count, { audit, item: null, location: null }); message.value = null; focus(); };
const when = (iso) => (iso ? new Date(iso).toLocaleString() : null);

const onKeydown = (event) => {
    if (event.key === 'Escape') return clear();
    if (event.key === 'F8') { event.preventDefault(); return undo(); }
    if (event.key === 'F9') { event.preventDefault(); return finish(); }
    if (event.altKey && /^[1-6]$/.test(event.key)) { event.preventDefault(); return setMode(MODES[Number(event.key) - 1]); }
    // Any key typed outside a field goes to the scan box, so a scan is never lost.
    const tag = document.activeElement?.tagName;
    if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT' && event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
        input.value?.focus();
    }
    return null;
};
onMounted(() => {
    window.addEventListener('keydown', onKeydown);
    loadActivity();
    focus();
});
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown));
</script>

<template>
    <Head :title="t('title')" />
    <AppLayout>
        <div class="ss">
            <PageHeader :title="t('title')" :description="t('description')" />

            <nav class="ss-modes" :aria-label="t('modes')">
                <button
                    v-for="entry in modes"
                    :key="entry.name"
                    type="button"
                    class="ss-mode"
                    :class="{ 'ss-mode-on': mode === entry.name }"
                    :disabled="!entry.allowed"
                    :aria-pressed="mode === entry.name"
                    @click="setMode(entry.name)"
                >
                    <kbd>{{ entry.number }}</kbd>{{ t(`mode.${entry.name}`) }}
                </button>
            </nav>

            <div class="ss-grid">
                <section>
                    <div class="ss-card">
                        <label class="ss-label" for="ss-scan">{{ prompt }}</label>
                        <div class="ss-scanrow">
                            <input
                                id="ss-scan"
                                ref="input"
                                v-model="code"
                                class="ss-input"
                                type="text"
                                autocomplete="off"
                                autocapitalize="off"
                                spellcheck="false"
                                enterkeyhint="done"
                                :placeholder="t('scanPlaceholder')"
                                @keydown.enter.prevent="submit()"
                            />
                            <button type="button" class="ss-camera" :title="t('camera')" :aria-label="t('camera')" @click="showCamera = true">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 12h10" /></svg>
                            </button>
                        </div>
                        <p v-if="message" class="ss-message" :class="`ss-message-${message.kind}`" :role="message.kind === 'bad' ? 'alert' : 'status'">{{ message.text }}</p>
                        <p v-else-if="loading" class="ss-message ss-message-info" role="status">{{ t('looking') }}</p>
                    </div>

                    <div v-if="mode === 'lookup'" class="ss-card ss-result" aria-live="polite">
                        <div v-if="!result" class="ss-idle">
                            <p class="ss-idle-title">{{ t('ready') }}</p>
                            <p class="ss-muted">{{ t('readyHint') }}</p>
                        </div>

                        <p v-else-if="!result.found" class="ss-bad ss-big" role="alert">{{ t('notFound', { code: result.code }) }}</p>

                        <template v-else-if="result.type === 'product'">
                            <p class="ss-kind">{{ t('product') }}</p>
                            <h2 class="ss-name">{{ result.product.name }}<span v-if="result.product.variant" class="ss-variant"> / {{ result.product.variant }}</span></h2>
                            <dl class="ss-facts">
                                <div><dt>{{ t('sku') }}</dt><dd>{{ result.product.sku || '-' }}</dd></div>
                                <div><dt>{{ t('barcode') }}</dt><dd>{{ result.product.barcode || '-' }}</dd></div>
                                <div class="ss-onhand"><dt>{{ t('onHand') }}</dt><dd>{{ result.product.stock }}</dd></div>
                            </dl>
                            <p v-if="result.product.has_variants" class="ss-note">{{ t('hasVariants') }}</p>

                            <h3 class="ss-sub">{{ t('stockByLocation') }}</h3>
                            <ul v-if="result.locations.length" class="ss-rows">
                                <li v-for="(bin, index) in result.locations" :key="index">
                                    <span>
                                        <strong>{{ bin.code || bin.name }}</strong>
                                        <small v-if="bin.warehouse || (bin.code && bin.name)">{{ [bin.code ? bin.name : null, bin.warehouse].filter(Boolean).join(' / ') }}</small>
                                    </span>
                                    <span class="ss-qty">{{ bin.quantity }}</span>
                                </li>
                            </ul>
                            <p v-else class="ss-muted">{{ t('noBins') }} <template v-if="result.default_location">{{ t('defaultLocation', { name: result.default_location }) }}</template></p>
                            <a class="ss-link" :href="result.product.url">{{ t('openProduct') }}</a>
                        </template>

                        <template v-else>
                            <p class="ss-kind">{{ t('location') }}</p>
                            <h2 class="ss-name">{{ result.location.code || result.location.name }}</h2>
                            <dl class="ss-facts">
                                <div><dt>{{ t('location') }}</dt><dd>{{ result.location.name }}</dd></div>
                                <div v-if="result.location.warehouse"><dt>{{ t('warehouse') }}</dt><dd>{{ result.location.warehouse }}</dd></div>
                            </dl>
                            <h3 class="ss-sub">{{ t('contents') }}</h3>
                            <ul v-if="result.contents.length" class="ss-rows">
                                <li v-for="(row, index) in result.contents" :key="index">
                                    <span>
                                        <strong>{{ row.name }}<template v-if="row.variant"> / {{ row.variant }}</template></strong>
                                        <small>{{ row.sku }}</small>
                                    </span>
                                    <span class="ss-qty">{{ row.quantity }}</span>
                                </li>
                            </ul>
                            <p v-else class="ss-muted">{{ t('empty') }}</p>
                        </template>
                    </div>

                    <div v-else-if="mode === 'move'" class="ss-card">
                        <ol class="ss-steps">
                            <li :class="{ 'ss-step-done': move.item, 'ss-step-now': step === 'item' }"><span>{{ t('item') }}</span><strong>{{ itemLabel(move.item) || t('waiting') }}</strong></li>
                            <li :class="{ 'ss-step-done': move.from, 'ss-step-now': step === 'from' }"><span>{{ t('from') }}</span><strong>{{ label(move.from) || t('waiting') }}</strong></li>
                            <li :class="{ 'ss-step-done': move.to, 'ss-step-now': step === 'to' }"><span>{{ t('to') }}</span><strong>{{ label(move.to) || t('waiting') }}</strong></li>
                            <li :class="{ 'ss-step-now': step === 'quantity' }"><span>{{ t('quantity') }}</span><strong>{{ t('typeAndEnter') }}</strong></li>
                        </ol>
                        <template v-if="move.item">
                            <h3 class="ss-sub">{{ t('stockByLocation') }}</h3>
                            <ul v-if="move.item.locations.length" class="ss-rows">
                                <li v-for="bin in move.item.locations" :key="bin.id"><span><strong>{{ bin.code || bin.name }}</strong></span><span class="ss-qty">{{ bin.quantity }}</span></li>
                            </ul>
                            <p v-else class="ss-muted">{{ t('noBins') }}</p>
                        </template>
                    </div>

                    <div v-else-if="mode === 'adjust'" class="ss-card">
                        <div class="ss-chips" role="group" :aria-label="t('reason')">
                            <button v-for="type in adjustmentTypes" :key="type" type="button" class="ss-chip" :class="{ 'ss-chip-on': adjust.type === type }" :aria-pressed="adjust.type === type" @click="setType(type)">{{ t(`type.${type}`) }}</button>
                        </div>
                        <ol class="ss-steps">
                            <li :class="{ 'ss-step-done': adjust.item, 'ss-step-now': step === 'item' }"><span>{{ t('item') }}</span><strong>{{ itemLabel(adjust.item) || t('waiting') }}</strong></li>
                            <li :class="{ 'ss-step-done': adjust.location !== undefined, 'ss-step-now': step === 'locationOptional' }"><span>{{ t('location') }}</span><strong>{{ adjust.location === undefined ? t('waiting') : (label(adjust.location) || t('allStock')) }}</strong></li>
                            <li :class="{ 'ss-step-now': step === 'signedQuantity' }"><span>{{ t('change') }}</span><strong>{{ t('signedHint') }}</strong></li>
                        </ol>
                        <p v-if="adjust.item" class="ss-hint">{{ t('onHandNow', { stock: adjust.item.stock }) }}</p>
                    </div>

                    <div v-else-if="mode === 'receive'" class="ss-card">
                        <div v-if="can.receive && can.blindReceive" class="ss-chips" role="group" :aria-label="t('mode.receive')">
                            <button type="button" class="ss-chip" :class="{ 'ss-chip-on': !receive.blind }" :aria-pressed="!receive.blind" @click="setBlind(false)">{{ t('againstPo') }}</button>
                            <button type="button" class="ss-chip" :class="{ 'ss-chip-on': receive.blind }" :aria-pressed="receive.blind" @click="setBlind(true)">{{ t('withoutPo') }}</button>
                        </div>

                        <ol v-if="receive.blind" class="ss-steps">
                            <li :class="{ 'ss-step-done': receive.item, 'ss-step-now': step === 'item' }"><span>{{ t('item') }}</span><strong>{{ itemLabel(receive.item) || t('waiting') }}</strong></li>
                            <li :class="{ 'ss-step-done': receive.bin, 'ss-step-now': step === 'location' }"><span>{{ t('location') }}</span><strong>{{ label(receive.bin) || t('waiting') }}</strong></li>
                            <li :class="{ 'ss-step-now': step === 'quantity' }"><span>{{ t('quantity') }}</span><strong>{{ t('typeAndEnter') }}</strong></li>
                        </ol>

                        <p v-else-if="!receive.po" class="ss-muted">{{ t('scanPoHint') }}</p>

                        <template v-else>
                            <div class="ss-doc">
                                <div>
                                    <p class="ss-kind">{{ t('purchaseOrder') }}</p>
                                    <h2 class="ss-name">{{ receive.po.number }}</h2>
                                    <p class="ss-muted">{{ [receive.po.supplier, receive.location ? t('receivingInto', { location: label(receive.location) }) : null].filter(Boolean).join(' / ') }}</p>
                                </div>
                                <button type="button" class="ss-primary" :disabled="!receiveUnits || loading" @click="finish">{{ t('finishReceive', { quantity: receiveUnits }) }}</button>
                            </div>
                            <ul class="ss-rows">
                                <li v-for="line in receive.lines" :key="line.id" :class="{ 'ss-row-done': line.remaining > 0 && line.scanned >= line.remaining, 'ss-row-off': line.remaining === 0 }">
                                    <span class="ss-grow"><strong>{{ line.name }}</strong><small>{{ line.sku }}</small></span>
                                    <span class="ss-qty">{{ line.scanned }} / {{ line.remaining }}</span>
                                </li>
                            </ul>
                            <p class="ss-hint">{{ t('multiplyHint') }}</p>
                        </template>
                    </div>

                    <div v-else-if="mode === 'count'" class="ss-card">
                        <template v-if="!count.audit">
                            <p v-if="!count.loaded" class="ss-muted">{{ t('looking') }}</p>
                            <p v-else-if="!count.audits.length" class="ss-muted">{{ t('noAudits') }}</p>
                            <template v-else>
                                <h3 class="ss-sub ss-sub-first">{{ t('chooseAudit') }}</h3>
                                <ul class="ss-pickers">
                                    <li v-for="audit in count.audits" :key="audit.id"><button type="button" @click="chooseAudit(audit)"><strong>{{ audit.number }}</strong><small>{{ audit.name }}</small></button></li>
                                </ul>
                            </template>
                        </template>
                        <template v-else>
                            <div class="ss-doc">
                                <div>
                                    <p class="ss-kind">{{ t('audit') }}</p>
                                    <h2 class="ss-name">{{ count.audit.number }}</h2>
                                    <p class="ss-muted">{{ count.audit.name }}</p>
                                </div>
                                <button v-if="count.audits.length > 1" type="button" class="ss-secondary" @click="chooseAudit(null)">{{ t('changeAudit') }}</button>
                            </div>
                            <ol class="ss-steps">
                                <li :class="{ 'ss-step-done': count.location }"><span>{{ t('location') }}</span><strong>{{ label(count.location) || t('anyLocation') }}</strong></li>
                                <li :class="{ 'ss-step-done': count.item, 'ss-step-now': step === 'countItem' }"><span>{{ t('item') }}</span><strong>{{ count.item ? [count.item.sku, count.item.name, count.item.location].filter(Boolean).join(' - ') : t('waiting') }}</strong></li>
                                <li :class="{ 'ss-step-now': step === 'counted' }"><span>{{ t('countedQuantity') }}</span><strong>{{ count.item && count.item.counted !== null ? t('countedBefore', { quantity: count.item.counted }) : t('typeAndEnter') }}</strong></li>
                            </ol>
                        </template>
                    </div>

                    <div v-else class="ss-card">
                        <p v-if="!pick.order" class="ss-muted">{{ t('scanOrderHint') }}</p>
                        <template v-else>
                            <div class="ss-doc">
                                <div>
                                    <p class="ss-kind">{{ t('order') }}</p>
                                    <h2 class="ss-name">{{ pick.order.number }}</h2>
                                    <p class="ss-muted">{{ pick.order.customer }}</p>
                                </div>
                                <button type="button" class="ss-primary" :disabled="!pickUnits || loading" @click="finish">{{ t('finishPick') }}</button>
                            </div>
                            <ul class="ss-rows">
                                <li v-for="line in pick.lines" :key="line.id" :class="{ 'ss-row-done': line.scanned >= line.quantity }">
                                    <span class="ss-bin">{{ line.bin || '-' }}</span>
                                    <span class="ss-grow"><strong>{{ line.name }}</strong><small>{{ line.sku }}</small></span>
                                    <span class="ss-qty">{{ line.scanned }} / {{ line.quantity }}</span>
                                </li>
                            </ul>
                            <p class="ss-hint">{{ t('multiplyHint') }}</p>
                        </template>
                    </div>
                </section>

                <aside>
                    <div class="ss-card">
                        <h3 class="ss-sub ss-sub-first">{{ t('keys') }}</h3>
                        <dl class="ss-keys">
                            <div><dt><kbd>{{ t('keyName.enter') }}</kbd></dt><dd>{{ t('key.enter') }}</dd></div>
                            <div><dt><kbd>{{ t('keyName.esc') }}</kbd></dt><dd>{{ t('key.esc') }}</dd></div>
                            <div><dt><kbd>{{ t('keyName.f8') }}</kbd></dt><dd>{{ t('key.undo') }}</dd></div>
                            <div><dt><kbd>{{ t('keyName.f9') }}</kbd></dt><dd>{{ t('key.finish') }}</dd></div>
                            <div><dt><kbd>{{ t('keyName.alt') }}</kbd></dt><dd>{{ t('key.mode') }}</dd></div>
                        </dl>
                        <a v-if="urls.commands" class="ss-link" :href="urls.commands" target="_blank" rel="noopener">{{ t('commandSheet') }}</a>
                    </div>

                    <div v-if="mode === 'lookup' && scans.length" class="ss-card">
                        <h3 class="ss-sub ss-sub-first">{{ t('history') }}</h3>
                        <ul class="ss-history">
                            <li v-for="(entry, index) in scans" :key="index">
                                <button type="button" @click="submit(entry.code)">
                                    <span :class="entry.found ? 'ss-dot-ok' : 'ss-dot-bad'" aria-hidden="true"></span>
                                    <span class="ss-history-text">
                                        <strong>{{ entry.code }}</strong>
                                        <small>{{ entry.label || t('notFound', { code: entry.code }) }}</small>
                                    </span>
                                    <time>{{ entry.at }}</time>
                                </button>
                            </li>
                        </ul>
                    </div>

                    <div class="ss-card">
                        <h3 class="ss-sub ss-sub-first">{{ t('activity') }}</h3>
                        <p v-if="!activity.length" class="ss-muted">{{ t('noActivity') }}</p>
                        <ul v-else class="ss-activity">
                            <li v-for="entry in activity" :key="entry.id">
                                <strong>{{ entry.text }}</strong>
                                <small>{{ [entry.user, when(entry.at)].filter(Boolean).join(' / ') }}</small>
                            </li>
                        </ul>
                    </div>
                </aside>
            </div>

            <BarcodeScannerModal :show="showCamera" raw @code-scanned="onCamera" @close="showCamera = false" />
        </div>
    </AppLayout>
</template>

<style scoped>
.ss-grid {
    display: grid;
    gap: 16px;
    margin-top: 24px;
    grid-template-columns: minmax(0, 1fr);
}

@media (min-width: 1100px) {
    .ss-grid {
        grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
        align-items: start;
    }
}

.ss-card {
    padding: 20px;
    border: 1px solid hsl(var(--border-subtle));
    border-radius: 8px;
    background: hsl(var(--surface-raised));
    color: hsl(var(--text-primary));
}

.ss-card + .ss-card {
    margin-top: 16px;
}

.ss-label {
    display: block;
    margin-bottom: 6px;
    font-size: 12px;
    font-weight: 500;
    color: hsl(var(--text-secondary));
}

.ss-scanrow {
    display: flex;
    gap: 8px;
}

.ss-input {
    flex: 1;
    min-width: 0;
    height: 52px;
    padding: 0 14px;
    border: 2px solid hsl(var(--border-strong));
    border-radius: 8px;
    background: hsl(var(--surface-canvas));
    color: hsl(var(--text-primary));
    font-size: 20px;
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}

.ss-input:focus {
    outline: none;
    border-color: hsl(var(--accent));
    box-shadow: 0 0 0 3px hsl(var(--ring) / 0.25);
}

.ss-camera {
    display: inline-flex;
    width: 52px;
    height: 52px;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    border: 1px solid hsl(var(--border-subtle));
    border-radius: 8px;
    background: hsl(var(--surface-base));
    color: hsl(var(--text-secondary));
    cursor: pointer;
}

.ss-camera:hover {
    color: hsl(var(--text-primary));
}

.ss-result {
    min-height: 220px;
}

.ss-idle {
    padding: 40px 0;
    text-align: center;
}

.ss-idle-title {
    margin: 0 0 4px;
    font-size: 18px;
    font-weight: 600;
}

.ss-muted {
    margin: 0;
    font-size: 14px;
    color: hsl(var(--text-tertiary));
}

.ss-bad {
    margin: 0;
    font-size: 14px;
    color: hsl(var(--status-danger));
}

.ss-big {
    padding: 40px 0;
    font-size: 18px;
    font-weight: 600;
    text-align: center;
}

.ss-kind {
    margin: 0;
    font-size: 12px;
    font-weight: 600;
    color: hsl(var(--text-tertiary));
}

.ss-name {
    margin: 2px 0 0;
    font-size: 24px;
    font-weight: 600;
    line-height: 1.25;
}

.ss-variant {
    color: hsl(var(--text-secondary));
}

.ss-facts {
    display: flex;
    flex-wrap: wrap;
    gap: 12px 32px;
    margin: 16px 0 0;
}

.ss-facts dt {
    font-size: 12px;
    color: hsl(var(--text-tertiary));
}

.ss-facts dd {
    margin: 2px 0 0;
    font-size: 15px;
    font-weight: 500;
}

.ss-onhand {
    margin-left: auto;
    text-align: right;
}

.ss-onhand dd {
    font-size: 34px;
    font-weight: 700;
    line-height: 1;
    font-variant-numeric: tabular-nums;
}

.ss-note {
    margin: 12px 0 0;
    padding: 10px 12px;
    border-radius: 6px;
    background: hsl(var(--status-warning) / 0.12);
    font-size: 13px;
}

.ss-sub {
    margin: 24px 0 8px;
    font-size: 13px;
    font-weight: 600;
    color: hsl(var(--text-secondary));
}

.ss-sub-first {
    margin-top: 0;
}

.ss-rows,
.ss-history {
    margin: 0;
    padding: 0;
    list-style: none;
}

.ss-rows li {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 10px 0;
    border-top: 1px solid hsl(var(--border-subtle));
    font-size: 14px;
}

.ss-rows small,
.ss-history small {
    display: block;
    font-size: 12px;
    color: hsl(var(--text-tertiary));
}

.ss-qty {
    font-size: 18px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
}

.ss-link {
    display: inline-block;
    margin-top: 16px;
    font-size: 13px;
    font-weight: 500;
    color: hsl(var(--accent));
}

.ss-history button {
    display: flex;
    width: 100%;
    align-items: center;
    gap: 10px;
    padding: 8px 0;
    border: 0;
    border-top: 1px solid hsl(var(--border-subtle));
    background: none;
    color: inherit;
    font: inherit;
    font-size: 13px;
    text-align: left;
    cursor: pointer;
}

.ss-history-text {
    min-width: 0;
    flex: 1;
}

.ss-history strong,
.ss-history small {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.ss-history strong {
    display: block;
}

.ss-history time {
    flex-shrink: 0;
    font-size: 12px;
    color: hsl(var(--text-tertiary));
}

.ss-dot-ok,
.ss-dot-bad {
    width: 8px;
    height: 8px;
    flex-shrink: 0;
    border-radius: 50%;
    background: hsl(var(--status-success));
}

.ss-dot-bad {
    background: hsl(var(--status-danger));
}

.ss-modes {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 20px;
}

.ss-mode,
.ss-chip,
.ss-secondary {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 40px;
    padding: 0 14px;
    border: 1px solid hsl(var(--border-subtle));
    border-radius: 8px;
    background: hsl(var(--surface-raised));
    color: hsl(var(--text-secondary));
    font: inherit;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
}

.ss-mode:hover:not(:disabled),
.ss-chip:hover,
.ss-secondary:hover {
    border-color: hsl(var(--border-strong));
    color: hsl(var(--text-primary));
}

.ss-mode:disabled {
    opacity: 0.45;
    cursor: not-allowed;
}

.ss-mode-on,
.ss-chip-on {
    border-color: hsl(var(--accent));
    background: hsl(var(--accent) / 0.1);
    color: hsl(var(--text-primary));
}

.ss kbd {
    display: inline-block;
    min-width: 20px;
    padding: 1px 5px;
    border: 1px solid hsl(var(--border-strong));
    border-radius: 4px;
    background: hsl(var(--surface-base));
    color: hsl(var(--text-secondary));
    font: 11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    text-align: center;
}

.ss .ss-grid {
    margin-top: 16px;
}

.ss-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 16px;
}

.ss-chip {
    min-height: 34px;
    font-size: 13px;
}

.ss-message {
    margin: 12px 0 0;
    padding: 10px 12px;
    border-radius: 6px;
    font-size: 15px;
    font-weight: 500;
}

.ss-message-ok {
    background: hsl(var(--status-success) / 0.14);
}

.ss-message-bad {
    background: hsl(var(--status-danger) / 0.14);
    color: hsl(var(--status-danger));
}

.ss-message-info {
    background: hsl(var(--surface-base));
    color: hsl(var(--text-secondary));
}

.ss-steps {
    margin: 0;
    padding: 0;
    list-style: none;
}

.ss-steps li {
    display: flex;
    align-items: baseline;
    gap: 16px;
    padding: 12px;
    border-left: 3px solid hsl(var(--border-subtle));
    color: hsl(var(--text-tertiary));
    font-size: 15px;
}

.ss-steps li + li {
    margin-top: 4px;
}

.ss-steps span {
    width: 110px;
    flex-shrink: 0;
    font-size: 12px;
}

.ss-steps strong {
    min-width: 0;
    font-weight: 500;
    overflow-wrap: anywhere;
}

.ss-steps .ss-step-done {
    border-left-color: hsl(var(--status-success));
    color: hsl(var(--text-primary));
}

.ss-steps .ss-step-now {
    border-left-color: hsl(var(--accent));
    background: hsl(var(--accent) / 0.08);
    color: hsl(var(--text-primary));
}

.ss-doc {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 12px;
}

.ss-primary {
    min-height: 44px;
    padding: 0 18px;
    border: 0;
    border-radius: 8px;
    background: hsl(var(--accent));
    color: #fff;
    font: inherit;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
}

.ss-primary:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

.ss-rows .ss-row-done {
    color: hsl(var(--status-success));
}

.ss-rows .ss-row-off {
    opacity: 0.5;
}

.ss-bin {
    width: 84px;
    flex-shrink: 0;
    font: 600 14px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}

.ss-grow {
    min-width: 0;
    flex: 1;
}

.ss-hint {
    margin: 12px 0 0;
    font-size: 12px;
    color: hsl(var(--text-tertiary));
}

.ss-pickers,
.ss-activity {
    margin: 0;
    padding: 0;
    list-style: none;
}

.ss-pickers button {
    display: block;
    width: 100%;
    padding: 12px;
    border: 1px solid hsl(var(--border-subtle));
    border-radius: 8px;
    background: none;
    color: inherit;
    font: inherit;
    font-size: 14px;
    text-align: left;
    cursor: pointer;
}

.ss-pickers li + li {
    margin-top: 8px;
}

.ss-pickers small,
.ss-activity small {
    display: block;
    font-size: 12px;
    color: hsl(var(--text-tertiary));
}

.ss-activity li {
    padding: 8px 0;
    border-top: 1px solid hsl(var(--border-subtle));
    font-size: 13px;
}

.ss-activity strong {
    font-weight: 500;
}

.ss-keys {
    margin: 0 0 4px;
}

.ss-keys div {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 5px 0;
    font-size: 13px;
}

.ss-keys dd {
    margin: 0;
    color: hsl(var(--text-secondary));
}
</style>
