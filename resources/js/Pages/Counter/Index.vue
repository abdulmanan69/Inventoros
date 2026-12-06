<script setup>
/**
 * Sales counter: scan or search items into a bill, take payment, print a
 * receipt, and start the next bill. Each sale is saved as a normal order
 * (delivered, paid) through POST /counter.
 *
 * The whole product list is loaded with the page, so a scan is matched in
 * the browser with no request: a USB/Bluetooth scanner types the code into
 * the scan box and presses Enter.
 */
import AppLayout from '@/Layouts/AppLayout.vue';
import PageHeader from '@/Components/ui/PageHeader.vue';
import Card from '@/Components/ui/Card.vue';
import Button from '@/Components/ui/Button.vue';
import { Head, Link } from '@inertiajs/vue3';
import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import axios from 'axios';
import { formatMoney } from '@/lib/money';
import { Minus, Plus, Trash2, ScanLine, Printer, CircleCheck, TriangleAlert } from '@lucide/vue';

// Camera scanning loads only when the scanner is opened.
const BarcodeScannerModal = defineAsyncComponent(() => import('@/Components/BarcodeScannerModal.vue'));

const { t } = useI18n();

const props = defineProps({
    products: { type: Array, default: () => [] },
    customers: { type: Array, default: () => [] },
    currency: { type: String, default: 'USD' },
    paymentMethods: { type: Array, default: () => [] },
    ordersNeedApproval: { type: Boolean, default: false },
});

const money = (value) => formatMoney(value, props.currency);
const norm = (value) => String(value ?? '').trim().toLowerCase();

// Stock is tracked locally between sales so warnings stay right without a reload.
const catalog = reactive(props.products.map((product) => ({
    ...product,
    variants: (product.variants || []).map((variant) => ({ ...variant })),
})));

// Every sellable thing: a product without variants, or one variant.
const sellables = computed(() => catalog.flatMap((product) => (product.has_variants
    ? product.variants.map((variant) => ({
        key: `${product.id}:${variant.id}`,
        product,
        variant,
        name: `${product.name} - ${variant.title}`,
        sku: variant.sku,
        barcode: variant.barcode,
        price: variant.price,
    }))
    : [{
        key: `${product.id}:`,
        product,
        variant: null,
        name: product.name,
        sku: product.sku,
        barcode: product.barcode,
        price: product.price,
    }])));

// Exact code -> sellable, for instant scans.
const byCode = computed(() => {
    const map = new Map();
    for (const item of sellables.value) {
        for (const code of [item.barcode, item.sku]) {
            const key = norm(code);
            if (key && !map.has(key)) map.set(key, item);
        }
    }
    return map;
});

// ---- Bill ----
const lines = ref([]);
const query = ref('');
const scanInput = ref(null);
const notFound = ref('');
const highlighted = ref(0);

const focusScan = () => nextTick(() => scanInput.value?.focus());

const stockOf = (line) => (line.variant ? line.variant.stock : line.product.stock);

const addSellable = (item) => {
    const existing = lines.value.find((line) => line.key === item.key);
    if (existing) {
        existing.quantity += 1;
    } else {
        lines.value.push({
            key: item.key,
            product: item.product,
            variant: item.variant,
            name: item.name,
            sku: item.sku,
            unit_price: Number.parseFloat(item.price) || 0,
            quantity: 1,
        });
    }
    query.value = '';
    notFound.value = '';
    lastSale.value = null;
    focusScan();
};

const results = computed(() => {
    const q = norm(query.value);
    if (q.length < 2) return [];
    return sellables.value
        .filter((item) => norm(item.name).includes(q) || norm(item.sku).includes(q) || norm(item.barcode).includes(q))
        .slice(0, 8);
});
watch(results, () => { highlighted.value = 0; });

const submitScan = (code = query.value) => {
    const q = norm(code);
    if (!q) return;
    const exact = byCode.value.get(q);
    if (exact) return addSellable(exact);
    if (code === query.value && results.value.length) return addSellable(results.value[highlighted.value] || results.value[0]);
    notFound.value = String(code).trim();
    query.value = '';
    focusScan();
};

const moveHighlight = (step) => {
    if (!results.value.length) return;
    highlighted.value = (highlighted.value + step + results.value.length) % results.value.length;
};

const changeQuantity = (line, step) => {
    line.quantity = Math.max(1, (Number.parseInt(line.quantity, 10) || 1) + step);
};
const cleanQuantity = (line) => {
    line.quantity = Math.max(1, Number.parseInt(line.quantity, 10) || 1);
};
const removeLine = (line) => {
    lines.value = lines.value.filter((other) => other !== line);
    focusScan();
};

// ---- Totals (an estimate: the server computes the saved figures) ----
const round2 = (value) => Math.round((value + Number.EPSILON) * 100) / 100;
const discount = ref('');
const lineNet = (line) => round2((Number.parseFloat(line.unit_price) || 0) * (Number.parseInt(line.quantity, 10) || 0));
const subtotal = computed(() => round2(lines.value.reduce((sum, line) => sum + lineNet(line), 0)));
const discountAmount = computed(() => Math.min(Math.max(Number.parseFloat(discount.value) || 0, 0), subtotal.value));
const tax = computed(() => {
    // The bill discount lowers each line's taxable amount in proportion.
    const factor = subtotal.value > 0 ? (subtotal.value - discountAmount.value) / subtotal.value : 0;
    return round2(lines.value.reduce((sum, line) => {
        const rate = Number.parseFloat(line.product.tax_rate) || 0;
        return sum + round2(lineNet(line) * factor * rate / 100);
    }, 0));
});
const total = computed(() => round2(subtotal.value - discountAmount.value + tax.value));
const itemCount = computed(() => lines.value.reduce((sum, line) => sum + (Number.parseInt(line.quantity, 10) || 0), 0));

// ---- Payment ----
const customerId = ref('');
const method = ref(props.paymentMethods[0]?.value || 'cash');
const tendered = ref('');
const isCash = computed(() => method.value === 'cash');
const tenderedAmount = computed(() => (tendered.value === '' ? null : Number.parseFloat(tendered.value) || 0));
const change = computed(() => (isCash.value && tenderedAmount.value !== null ? round2(Math.max(0, tenderedAmount.value - total.value)) : 0));
const shortBy = computed(() => (isCash.value && tenderedAmount.value !== null ? round2(Math.max(0, total.value - tenderedAmount.value)) : 0));
const methodLabel = (value) => t(`counter.methods.${value}`);

const PRINT_KEY = 'counter.printReceipt';
const printReceipt = ref(true);
try { printReceipt.value = window.localStorage.getItem(PRINT_KEY) !== '0'; } catch { /* private mode */ }
watch(printReceipt, (value) => {
    try { window.localStorage.setItem(PRINT_KEY, value ? '1' : '0'); } catch { /* private mode */ }
});

// ---- Complete the sale ----
const saving = ref(false);
const error = ref('');
const lastSale = ref(null);
const receiptFrame = ref(null);

const printUrl = (url) => `${url}${url.includes('?') ? '&' : '?'}print=1&t=${Date.now()}`;
const printSale = (sale) => {
    // The receipt page prints itself inside this hidden frame.
    if (receiptFrame.value) receiptFrame.value.src = printUrl(sale.receipt_url);
};

const canComplete = computed(() => lines.value.length > 0 && !saving.value && !props.ordersNeedApproval);

const complete = async () => {
    if (!canComplete.value) return;
    saving.value = true;
    error.value = '';
    try {
        const { data } = await axios.post(route('counter.store'), {
            customer_id: customerId.value || null,
            payment_method: method.value,
            amount_tendered: isCash.value && tenderedAmount.value !== null ? tenderedAmount.value.toFixed(2) : null,
            discount_type: discountAmount.value > 0 ? 'fixed' : null,
            discount_value: discountAmount.value > 0 ? discountAmount.value.toFixed(2) : null,
            items: lines.value.map((line) => ({
                product_id: line.product.id,
                product_variant_id: line.variant?.id ?? null,
                quantity: Number.parseInt(line.quantity, 10) || 1,
                unit_price: (Number.parseFloat(line.unit_price) || 0).toFixed(2),
            })),
        });

        for (const line of lines.value) {
            const target = line.variant || line.product;
            target.stock = Math.max(0, target.stock - (Number.parseInt(line.quantity, 10) || 0));
        }
        lastSale.value = data;
        if (printReceipt.value) printSale(data);

        lines.value = [];
        discount.value = '';
        tendered.value = '';
        customerId.value = '';
        notFound.value = '';
    } catch (err) {
        const response = err.response?.data;
        const first = response?.errors ? Object.values(response.errors)[0]?.[0] : null;
        error.value = first || response?.message || t('counter.saveFailed');
    } finally {
        saving.value = false;
        focusScan();
    }
};

const clearBill = () => {
    lines.value = [];
    discount.value = '';
    tendered.value = '';
    error.value = '';
    focusScan();
};

// ---- Camera ----
const showCamera = ref(false);
const onCameraScan = (code) => {
    showCamera.value = false;
    submitScan(String(code || ''));
};

// F9 completes the sale from anywhere on the page.
const onKeydown = (event) => {
    if (event.key === 'F9') {
        event.preventDefault();
        complete();
    }
};
onMounted(() => {
    window.addEventListener('keydown', onKeydown);
    focusScan();
});
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown));

const fieldInput = 'h-9 w-full rounded-md border border-border-subtle bg-surface-canvas px-3 text-sm text-text-primary placeholder:text-text-tertiary ds-focus-ring';
// Bill row inputs set their own width.
const lineInput = 'h-9 shrink-0 rounded-md border border-border-subtle bg-surface-canvas text-sm text-text-primary ds-focus-ring';
const fieldLabel = 'mb-1 block text-xs font-medium text-text-secondary';
</script>

<template>
    <Head :title="t('counter.title')" />

    <AppLayout>
        <template #header>
            <div class="flex items-center gap-2 text-xs">
                <Link data-crumb-root :href="route('dashboard')" class="text-text-tertiary hover:text-text-primary">{{ t('nav.sections.workspace') }}</Link>
                <span class="text-text-tertiary">/</span>
                <span class="font-medium text-text-primary">{{ t('counter.title') }}</span>
            </div>
        </template>

        <PageHeader :title="t('counter.title')" :description="t('counter.description')" />

        <p v-if="ordersNeedApproval" class="mt-4 flex items-start gap-2 rounded-md border border-status-warning/40 bg-status-warning/10 p-3 text-sm text-text-primary" role="alert">
            <TriangleAlert :size="16" class="mt-0.5 shrink-0" />
            {{ t('counter.needsApproval') }}
        </p>

        <div class="mt-6 grid grid-cols-1 gap-4 xl:grid-cols-3">
            <!-- Bill -->
            <div class="space-y-4 xl:col-span-2">
                <Card>
                    <label for="counter-scan" :class="fieldLabel">{{ t('counter.scanLabel') }}</label>
                    <div class="relative flex gap-2">
                        <div class="relative min-w-0 flex-1">
                            <input
                                id="counter-scan"
                                ref="scanInput"
                                v-model="query"
                                type="text"
                                autocomplete="off"
                                autocapitalize="off"
                                spellcheck="false"
                                enterkeyhint="done"
                                class="h-11 w-full rounded-md border border-border-subtle bg-surface-canvas px-3 text-base text-text-primary placeholder:text-text-tertiary ds-focus-ring"
                                :placeholder="t('counter.scanPlaceholder')"
                                data-testid="counter-scan"
                                @keydown.enter.prevent="submitScan()"
                                @keydown.down.prevent="moveHighlight(1)"
                                @keydown.up.prevent="moveHighlight(-1)"
                                @keydown.esc="query = ''"
                            />
                            <ul
                                v-if="results.length"
                                class="absolute inset-x-0 top-full z-20 mt-1 max-h-80 overflow-auto rounded-md border border-border-subtle bg-surface-raised py-1 shadow-lg"
                                role="listbox"
                            >
                                <li v-for="(item, index) in results" :key="item.key" role="option" :aria-selected="index === highlighted">
                                    <button
                                        type="button"
                                        class="flex w-full items-center justify-between gap-3 px-3 py-2 text-start text-sm"
                                        :class="index === highlighted ? 'bg-surface-overlay' : 'hover:bg-surface-overlay'"
                                        @click="addSellable(item)"
                                    >
                                        <span class="min-w-0">
                                            <span class="block truncate font-medium text-text-primary">{{ item.name }}</span>
                                            <span class="block truncate text-xs text-text-tertiary">{{ item.sku }}<template v-if="item.barcode && item.barcode !== item.sku"> / {{ item.barcode }}</template></span>
                                        </span>
                                        <span class="shrink-0 text-end">
                                            <span class="block font-medium text-text-primary">{{ money(item.price) }}</span>
                                            <span class="block text-xs text-text-tertiary">{{ t('counter.inStock', { count: item.variant ? item.variant.stock : item.product.stock }) }}</span>
                                        </span>
                                    </button>
                                </li>
                            </ul>
                        </div>
                        <Button type="button" variant="secondary" size="lg" :title="t('counter.camera')" :aria-label="t('counter.camera')" @click="showCamera = true">
                            <ScanLine :size="18" />
                        </Button>
                    </div>
                    <p v-if="notFound" class="mt-2 text-sm text-status-danger" role="alert">{{ t('counter.notFound', { code: notFound }) }}</p>
                </Card>

                <Card :padded="false">
                    <div class="flex items-center justify-between px-5 pt-5">
                        <h2 class="text-sm font-semibold text-text-primary">{{ t('counter.bill') }} <span v-if="itemCount" class="font-normal text-text-tertiary">({{ t('counter.items', { count: itemCount }) }})</span></h2>
                        <button v-if="lines.length" type="button" class="text-xs font-medium text-status-danger hover:underline" @click="clearBill">{{ t('counter.clear') }}</button>
                    </div>

                    <p v-if="!lines.length" class="px-5 py-12 text-center text-sm text-text-tertiary">{{ t('counter.empty') }}</p>

                    <ul v-else class="divide-y divide-border-subtle px-5 pb-3 pt-1" data-testid="counter-lines">
                        <li v-for="line in lines" :key="line.key" class="flex flex-wrap items-center gap-x-3 gap-y-2 py-3">
                            <div class="min-w-0 flex-1 basis-48">
                                <span class="block truncate text-sm font-medium text-text-primary">{{ line.name }}</span>
                                <span class="block text-xs text-text-tertiary">{{ line.sku }}</span>
                                <span v-if="line.quantity > stockOf(line)" class="block text-xs text-status-danger">{{ t('counter.onlyInStock', { count: stockOf(line) }) }}</span>
                            </div>
                            <input v-model="line.unit_price" type="number" min="0" step="0.01" inputmode="decimal" :class="[lineInput, 'w-24 px-2 text-end']" :aria-label="t('counter.price')" />
                            <div class="flex items-center gap-1">
                                <button type="button" class="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border-subtle text-text-secondary hover:bg-surface-overlay ds-focus-ring" :aria-label="t('counter.less')" @click="changeQuantity(line, -1)"><Minus :size="14" /></button>
                                <input v-model="line.quantity" type="number" min="1" step="1" inputmode="numeric" :class="[lineInput, 'w-14 px-1 text-center']" :aria-label="t('counter.quantity')" @blur="cleanQuantity(line)" />
                                <button type="button" class="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border-subtle text-text-secondary hover:bg-surface-overlay ds-focus-ring" :aria-label="t('counter.more')" @click="changeQuantity(line, 1)"><Plus :size="14" /></button>
                            </div>
                            <span class="w-28 shrink-0 text-end text-sm font-semibold tabular-nums text-text-primary">{{ money(lineNet(line)) }}</span>
                            <button type="button" class="rounded-md p-1.5 text-text-tertiary hover:bg-surface-overlay hover:text-status-danger ds-focus-ring" :aria-label="t('counter.remove')" @click="removeLine(line)"><Trash2 :size="15" /></button>
                        </li>
                    </ul>
                </Card>
            </div>

            <!-- Payment -->
            <div class="space-y-4">
                <div v-if="lastSale" class="rounded-lg border border-status-success/40 bg-status-success/10 p-4" role="status" data-testid="counter-last-sale">
                    <p class="flex items-center gap-2 text-sm font-semibold text-text-primary"><CircleCheck :size="16" class="text-status-success" />{{ t('counter.saved', { number: lastSale.order_number }) }}</p>
                    <p class="mt-1 text-sm text-text-secondary">{{ t('counter.savedTotal', { total: money(lastSale.total) }) }}</p>
                    <p v-if="Number(lastSale.change) > 0" class="mt-1 text-lg font-semibold text-text-primary">{{ t('counter.changeDue') }}: {{ money(lastSale.change) }}</p>
                    <div class="mt-2 flex flex-wrap gap-3 text-xs font-medium">
                        <button type="button" class="inline-flex items-center gap-1 text-brand hover:text-brand-hover" @click="printSale(lastSale)"><Printer :size="13" />{{ t('counter.printAgain') }}</button>
                        <Link :href="lastSale.order_url" class="text-brand hover:text-brand-hover">{{ t('counter.viewOrder') }}</Link>
                    </div>
                </div>

                <Card>
                    <div class="space-y-4">
                        <div>
                            <label for="counter-customer" :class="fieldLabel">{{ t('counter.customer') }}</label>
                            <select id="counter-customer" v-model="customerId" :class="fieldInput">
                                <option value="">{{ t('counter.walkIn') }}</option>
                                <option v-for="customer in customers" :key="customer.id" :value="customer.id">{{ customer.name }}</option>
                            </select>
                        </div>

                        <div>
                            <label for="counter-discount" :class="fieldLabel">{{ t('counter.discount') }}</label>
                            <input id="counter-discount" v-model="discount" type="number" min="0" step="0.01" inputmode="decimal" :class="fieldInput" placeholder="0.00" />
                        </div>

                        <dl class="space-y-1 border-t border-border-subtle pt-3 text-sm">
                            <div class="flex justify-between text-text-secondary"><dt>{{ t('counter.subtotal') }}</dt><dd>{{ money(subtotal) }}</dd></div>
                            <div v-if="discountAmount > 0" class="flex justify-between text-text-secondary"><dt>{{ t('counter.discount') }}</dt><dd>-{{ money(discountAmount) }}</dd></div>
                            <div v-if="tax > 0" class="flex justify-between text-text-secondary"><dt>{{ t('counter.tax') }}</dt><dd>{{ money(tax) }}</dd></div>
                            <div class="flex items-baseline justify-between pt-1 text-text-primary">
                                <dt class="text-base font-semibold">{{ t('counter.total') }}</dt>
                                <dd class="text-3xl font-bold tabular-nums" data-testid="counter-total">{{ money(total) }}</dd>
                            </div>
                        </dl>

                        <div>
                            <span :class="fieldLabel">{{ t('counter.payment') }}</span>
                            <div class="grid grid-cols-3 gap-2">
                                <button
                                    v-for="option in paymentMethods"
                                    :key="option.value"
                                    type="button"
                                    class="h-10 rounded-md border px-2 text-sm font-medium ds-focus-ring"
                                    :class="method === option.value ? 'border-brand-solid bg-brand-solid text-brand-solid-foreground' : 'border-border-subtle text-text-secondary hover:bg-surface-overlay'"
                                    :aria-pressed="method === option.value"
                                    @click="method = option.value"
                                >
                                    {{ methodLabel(option.value) }}
                                </button>
                            </div>
                        </div>

                        <div v-if="isCash">
                            <label for="counter-tendered" :class="fieldLabel">{{ t('counter.cashReceived') }}</label>
                            <div class="flex gap-2">
                                <input id="counter-tendered" v-model="tendered" type="number" min="0" step="0.01" inputmode="decimal" class="h-11 w-full rounded-md border border-border-subtle bg-surface-canvas px-3 text-lg text-text-primary ds-focus-ring" :placeholder="total.toFixed(2)" @keydown.enter.prevent="complete" />
                                <Button type="button" variant="secondary" size="lg" @click="tendered = total.toFixed(2)">{{ t('counter.exact') }}</Button>
                            </div>
                            <p v-if="change > 0" class="mt-2 flex items-baseline justify-between text-text-primary">
                                <span class="text-sm font-semibold">{{ t('counter.changeDue') }}</span>
                                <span class="text-2xl font-bold tabular-nums">{{ money(change) }}</span>
                            </p>
                            <p v-else-if="shortBy > 0" class="mt-2 text-sm text-status-danger">{{ t('counter.shortBy', { amount: money(shortBy) }) }}</p>
                        </div>

                        <label class="flex items-center gap-2 text-sm text-text-secondary">
                            <input v-model="printReceipt" type="checkbox" class="rounded border-border-subtle text-brand" />
                            {{ t('counter.printReceipt') }}
                        </label>

                        <p v-if="error" class="rounded-md bg-status-danger/10 p-3 text-sm text-status-danger" role="alert">{{ error }}</p>

                        <button
                            type="button"
                            class="h-14 w-full rounded-md bg-brand-solid text-base font-semibold text-brand-solid-foreground hover:bg-brand-solid-hover disabled:opacity-50 ds-focus-ring"
                            :disabled="!canComplete"
                            data-testid="counter-complete"
                            @click="complete"
                        >
                            {{ saving ? t('counter.saving') : t('counter.complete') }}
                        </button>
                    </div>
                </Card>
            </div>
        </div>

        <!-- Receipt prints from here without leaving the counter -->
        <iframe ref="receiptFrame" class="pointer-events-none fixed bottom-0 right-0 h-0 w-0 border-0 opacity-0" aria-hidden="true" tabindex="-1" :title="t('counter.receipt')"></iframe>

        <BarcodeScannerModal :show="showCamera" raw @code-scanned="onCameraScan" @close="showCamera = false" />
    </AppLayout>
</template>
