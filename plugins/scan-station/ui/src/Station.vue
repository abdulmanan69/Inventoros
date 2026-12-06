<script setup>
/**
 * Scan station: one screen driven by a scanner or the keyboard.
 * The scan field keeps focus; Enter confirms and Esc clears.
 * This version identifies products and locations; more workflows build on it.
 */
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';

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
});

const code = ref('');
const input = ref(null);
const loading = ref(false);
const result = ref(null);
const error = ref('');
const history = ref([]);
const showCamera = ref(false);

const focus = () => nextTick(() => input.value?.focus());

const csrf = () => document.querySelector('meta[name="csrf-token"]')?.getAttribute('content')
    || decodeURIComponent((document.cookie.match(/XSRF-TOKEN=([^;]+)/) || [])[1] || '');

const lookup = async (value = code.value) => {
    const scanned = String(value || '').trim();
    if (!scanned || loading.value) return;
    loading.value = true;
    error.value = '';
    code.value = '';
    try {
        const token = csrf();
        const response = await fetch(props.lookupUrl, {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
                'X-XSRF-TOKEN': token,
                'X-CSRF-TOKEN': token,
            },
            body: JSON.stringify({ code: scanned }),
        });
        if (!response.ok) throw new Error(String(response.status));
        const data = await response.json();
        result.value = data;
        history.value = [{
            code: scanned,
            found: data.found,
            label: data.found ? (data.type === 'product' ? data.product.name : data.location.name) : '',
            at: new Date().toLocaleTimeString(),
        }, ...history.value].slice(0, 12);
    } catch {
        result.value = null;
        error.value = t('failed');
    } finally {
        loading.value = false;
        focus();
    }
};

const clear = () => {
    code.value = '';
    result.value = null;
    error.value = '';
    focus();
};

const onCamera = (value) => {
    showCamera.value = false;
    lookup(value);
};

// Any key typed outside a field goes to the scan box, so a scan is never lost.
const onKeydown = (event) => {
    if (event.key === 'Escape') return clear();
    const tag = document.activeElement?.tagName;
    if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT' && event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
        input.value?.focus();
    }
};
onMounted(() => {
    window.addEventListener('keydown', onKeydown);
    focus();
});
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown));
</script>

<template>
    <Head :title="t('title')" />
    <AppLayout>
        <div class="ss">
            <PageHeader :title="t('title')" :description="t('description')" />

            <div class="ss-grid">
                <section>
                    <div class="ss-card">
                        <label class="ss-label" for="ss-scan">{{ t('scanLabel') }}</label>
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
                                @keydown.enter.prevent="lookup()"
                            />
                            <button type="button" class="ss-camera" :title="t('camera')" :aria-label="t('camera')" @click="showCamera = true">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 12h10" /></svg>
                            </button>
                        </div>
                    </div>

                    <div class="ss-card ss-result" aria-live="polite">
                        <p v-if="loading" class="ss-muted">{{ t('looking') }}</p>
                        <p v-else-if="error" class="ss-bad" role="alert">{{ error }}</p>

                        <div v-else-if="!result" class="ss-idle">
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
                </section>

                <aside class="ss-card">
                    <h3 class="ss-sub ss-sub-first">{{ t('history') }}</h3>
                    <p v-if="!history.length" class="ss-muted">{{ t('noHistory') }}</p>
                    <ul v-else class="ss-history">
                        <li v-for="(entry, index) in history" :key="index">
                            <button type="button" @click="lookup(entry.code)">
                                <span :class="entry.found ? 'ss-dot-ok' : 'ss-dot-bad'" aria-hidden="true"></span>
                                <span class="ss-history-text">
                                    <strong>{{ entry.code }}</strong>
                                    <small>{{ entry.label || t('notFound', { code: entry.code }) }}</small>
                                </span>
                                <time>{{ entry.at }}</time>
                            </button>
                        </li>
                    </ul>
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
</style>
