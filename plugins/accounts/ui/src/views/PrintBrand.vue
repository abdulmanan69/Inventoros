<script setup>
/**
 * The company's logo (top) or the software supplier's line (bottom) on a
 * printed sheet. Both come from the app and show on paper only.
 */
import { computed } from 'vue';

defineProps({ part: { type: String, default: 'top' } });

const page = window.Inventoros.Inertia.usePage();
const brand = computed(() => page.props.printBranding ?? {});
</script>

<template>
    <img v-if="part === 'top' && brand.logo" :src="brand.logo" alt="" class="acc-print-only acc-print-logo" />
    <p v-else-if="part === 'bottom' && brand.line" class="acc-print-only acc-print-line">{{ brand.line }}</p>
</template>
