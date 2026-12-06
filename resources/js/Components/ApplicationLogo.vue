<script setup>
import { computed } from 'vue';
import { usePage } from '@inertiajs/vue3';

const page = usePage();
const name = computed(() => page.props.brand?.name || '');
</script>

<template>
    <img src="/images/brand/logo.svg" :alt="name" />
</template>
