<script setup>
/**
 * Dispatch: delivery runs with the company's own riders. The section and the
 * open run are kept in the URL hash so a reload opens the same screen.
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { loadBoot, store } from './store.js';
import Runs from './views/Runs.vue';
import RunForm from './views/RunForm.vue';
import RunDetail from './views/RunDetail.vue';
import People from './views/People.vue';

const {
    layouts: { AppLayout },
    ui: { PageHeader },
    Inertia: { Head },
} = window.Inventoros;

const props = defineProps({
    title: { type: String, default: 'Dispatch' },
    dataUrl: { type: String, required: true },
    actionUrl: { type: String, required: true },
    currency: { type: String, default: 'USD' },
    organization: { type: String, default: '' },
});

store.dataUrl = props.dataUrl;
store.actionUrl = props.actionUrl;
store.currency = props.currency;
store.organization = props.organization;

const sections = computed(() => [
    { name: 'runs', label: store.can.manage ? 'Runs' : 'My runs' },
    ...(store.can.manage ? [{ name: 'riders', label: 'Riders and vehicles' }] : []),
]);

const section = ref('runs');
const runId = ref(null);
const error = ref('');

function readHash() {
    const hash = window.location.hash.replace(/^#\/?/, '');
    const run = hash.match(/^run\/(\d+)$/);
    if (run) {
        section.value = 'runs';
        runId.value = Number(run[1]);
        return;
    }
    runId.value = null;
    const known = hash === 'new' ? store.can.manage : sections.value.some((entry) => entry.name === hash);
    section.value = known ? hash : 'runs';
}

function go(name) {
    window.history.replaceState(null, '', `#${name}`);
    readHash();
}

onMounted(async () => {
    const result = await loadBoot();
    if (!result.ok) {
        error.value = result.error;
    }
    readHash();
    window.addEventListener('hashchange', readHash);
});

onBeforeUnmount(() => window.removeEventListener('hashchange', readHash));
</script>

<template>
    <Head :title="title" />
    <AppLayout>
        <div class="dsp">
            <PageHeader
                title="Dispatch"
                description="Send orders out with your own riders, collect cash on delivery and settle it when they return."
            />

            <p v-if="error" class="dsp-message dsp-message-bad">{{ error }}</p>

            <template v-if="store.ready">
                <nav v-if="sections.length > 1" class="dsp-nav dsp-noprint" aria-label="Dispatch sections">
                    <button
                        v-for="entry in sections"
                        :key="entry.name"
                        type="button"
                        class="dsp-tab"
                        :class="{ 'dsp-tab-on': section === entry.name || (entry.name === 'runs' && section === 'new') }"
                        :aria-current="section === entry.name ? 'page' : undefined"
                        @click="go(entry.name)"
                    >
                        {{ entry.label }}
                    </button>
                </nav>

                <RunDetail v-if="runId" :id="runId" :key="runId" @back="go('runs')" />
                <RunForm v-else-if="section === 'new'" @saved="(id) => go(`run/${id}`)" @cancel="go('runs')" @riders="go('riders')" />
                <People v-else-if="section === 'riders'" />
                <Runs v-else @open="(id) => go(`run/${id}`)" @new="go('new')" @riders="go('riders')" />
            </template>
            <p v-else-if="!error" class="dsp-muted">Loading...</p>
        </div>
    </AppLayout>
</template>
