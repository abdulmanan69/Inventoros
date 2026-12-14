<script setup>
import { computed } from 'vue';
import { t, provinces } from './i18n.js';
const props = defineProps({ form: Object, mode: String });
const fields = computed(() => props.form.plugin_fields.tax_billing);
</script>
<template>
    <div v-if="fields" class="tb-row">
        <p class="tb-help">{{ mode === 'india_gst' ? t('customerGstHelp') : (mode === 'pakistan_sales_tax' ? t('customerPakistanHelp') : t('customerTaxHelp')) }}</p>
        <label class="tb-field">{{ t('defaultSupplyRegionCode') }}<input v-model="fields.region_code" class="tb-control" :maxlength="mode === 'india_gst' ? 2 : 80" :list="mode === 'pakistan_sales_tax' ? 'tb-customer-provinces' : null" /><datalist id="tb-customer-provinces"><option v-for="province in provinces" :key="province" :value="province" /></datalist></label>
        <p v-if="form.errors['plugin_fields.tax_billing.region_code']" class="tb-errors">{{ form.errors['plugin_fields.tax_billing.region_code'] }}</p>
    </div>
</template>
