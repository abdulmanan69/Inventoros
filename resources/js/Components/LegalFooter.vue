<script setup>
import { computed } from 'vue';
import { usePage } from '@inertiajs/vue3';

// The license notice and source link live on /legal, linked from the
// account menu ("About & legal") and the portal header.
defineProps({ singleLine: { type: Boolean, default: false } });
const year = new Date().getFullYear();
const page = usePage();
const brandName = computed(() => page.props.auth?.organization?.name || page.props.brand?.name || '');
</script>

<template>
    <footer class="text-xs text-text-tertiary" :class="{ 'min-w-0 max-w-full shrink-0 overflow-x-auto overscroll-x-contain ds-scroll ds-focus-ring': singleLine }" :tabindex="singleLine ? 0 : undefined">
        <p class="flex items-center gap-x-2 gap-y-1" :class="singleLine ? 'w-max min-w-full flex-nowrap whitespace-nowrap' : 'flex-wrap'">
            <span>&copy; {{ year }} {{ brandName }}</span>
        </p>
    </footer>
</template>
