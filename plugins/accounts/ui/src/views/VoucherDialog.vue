<script setup>
/** One voucher with its lines; void and print from here. */
import { computed, onMounted, ref, watch } from 'vue';
import PrintBrand from './PrintBrand.vue';
import { figure, get, money, post, store, typeLabel } from '../store.js';

const voucher = ref(null);
const error = ref('');
const reason = ref('');
const voiding = ref(false);
const hasCentres = computed(() => (voucher.value?.lines || []).some((line) => line.cost_centre_id));

async function load() {
    voucher.value = null;
    error.value = '';
    const result = await get(`vouchers/${store.openVoucher}`);
    if (result.ok) {
        voucher.value = result.data;
    } else {
        error.value = result.error;
    }
}

async function voidIt() {
    if (!reason.value.trim()) {
        error.value = 'Write the reason for voiding.';
        return;
    }
    const result = await post(`vouchers/${voucher.value.id}/void`, { reason: reason.value });
    if (result.ok) {
        voucher.value = result.data.voucher;
        voiding.value = false;
        reason.value = '';
        error.value = '';
        store.voucherChanged = Date.now();
    } else {
        error.value = result.error;
    }
}

function close() {
    store.openVoucher = null;
}

const print = () => window.print();

onMounted(load);
watch(() => store.openVoucher, (id) => id && load());
</script>

<template>
    <div class="acc-overlay" role="dialog" aria-modal="true" @click.self="close">
        <div class="acc-dialog acc-print">
            <PrintBrand />
            <p v-if="error" class="acc-message acc-message-bad">{{ error }}</p>
            <p v-if="!voucher && !error" class="acc-muted">Loading...</p>

            <template v-if="voucher">
                <div class="acc-head">
                    <h2>
                        {{ voucher.number }}
                        <span class="acc-badge">{{ typeLabel(voucher.type) }}</span>
                        <span v-if="voucher.status === 'void'" class="acc-badge acc-badge-void">Void</span>
                    </h2>
                    <div class="acc-row acc-noprint">
                        <button type="button" class="acc-btn acc-btn-small" @click="print">Print</button>
                        <button type="button" class="acc-btn acc-btn-small" @click="close">Close</button>
                    </div>
                </div>

                <div class="acc-grid">
                    <div><span class="acc-muted acc-small">Date</span><br>{{ voucher.date }}</div>
                    <div><span class="acc-muted acc-small">Amount</span><br>{{ money(voucher.amount) }}</div>
                    <div v-if="voucher.payee"><span class="acc-muted acc-small">Party</span><br>{{ voucher.payee }}</div>
                    <div v-if="voucher.reference"><span class="acc-muted acc-small">Reference</span><br>{{ voucher.reference }}</div>
                    <div v-if="voucher.currency"><span class="acc-muted acc-small">Entered in</span><br>{{ voucher.currency }} at {{ voucher.rate }}</div>
                </div>
                <p v-if="voucher.narration" style="margin: 12px 0 0;">{{ voucher.narration }}</p>
                <p v-if="voucher.void_reason" class="acc-message acc-message-bad">Void: {{ voucher.void_reason }}</p>

                <div class="acc-table-wrap" style="margin-top: 12px;">
                    <table class="acc-table">
                        <thead>
                            <tr>
                                <th>Account</th>
                                <th>Party</th>
                                <th>Note</th>
                                <th v-if="hasCentres">Cost centre</th>
                                <th v-if="voucher.currency" class="acc-num">{{ voucher.currency }}</th>
                                <th class="acc-num">Debit</th>
                                <th class="acc-num">Credit</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="(line, index) in voucher.lines" :key="index">
                                <td>{{ line.account }}</td>
                                <td>{{ line.party }}</td>
                                <td>{{ line.memo }}</td>
                                <td v-if="hasCentres">{{ line.cost_centre }}</td>
                                <td v-if="voucher.currency" class="acc-num">{{ figure(line.fc_debit || line.fc_credit) }}</td>
                                <td class="acc-num">{{ figure(line.debit) }}</td>
                                <td class="acc-num">{{ figure(line.credit) }}</td>
                            </tr>
                        </tbody>
                        <tfoot>
                            <tr>
                                <td :colspan="3 + (hasCentres ? 1 : 0) + (voucher.currency ? 1 : 0)">Total</td>
                                <td class="acc-num">{{ figure(voucher.amount) }}</td>
                                <td class="acc-num">{{ figure(voucher.amount) }}</td>
                            </tr>
                        </tfoot>
                    </table>
                </div>

                <p v-if="voucher.source_type" class="acc-muted acc-small" style="margin-top: 12px;">
                    This voucher belongs to another record (a sale, purchase, asset, cheque, payslip or purchase return) and follows it. Change or cancel that record instead.
                </p>
                <div
                    v-else-if="store.can.manage && voucher.status === 'posted'"
                    class="acc-noprint"
                    style="margin-top: 16px;"
                >
                    <button v-if="!voiding" type="button" class="acc-btn acc-btn-danger acc-btn-small" @click="voiding = true">
                        Void this voucher
                    </button>
                    <div v-else class="acc-row">
                        <label class="acc-field" style="flex: 1;">
                            <span>Reason for voiding</span>
                            <input v-model="reason" type="text" class="acc-input" maxlength="255">
                        </label>
                        <button type="button" class="acc-btn acc-btn-danger" @click="voidIt">Void</button>
                        <button type="button" class="acc-btn" @click="voiding = false">Keep</button>
                    </div>
                </div>
            </template>
            <PrintBrand part="bottom" />
        </div>
    </div>
</template>
