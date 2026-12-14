<script setup>
import { onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { BellRing } from '@lucide/vue';
import Card from '@/Components/ui/Card.vue';
import Button from '@/Components/ui/Button.vue';
import { disablePush, enablePush, needsHomeScreen, pushState } from '@/lib/push';

const { t } = useI18n();
const state = ref('loading');
const busy = ref(false);
const failed = ref(false);
const homeScreen = ref(false);

onMounted(async () => {
    homeScreen.value = needsHomeScreen();
    state.value = await pushState().catch(() => 'unsupported');
});

const toggle = async () => {
    busy.value = true;
    failed.value = false;
    try {
        state.value = state.value === 'on' ? await disablePush() : await enablePush();
    } catch (error) {
        failed.value = true;
    } finally {
        busy.value = false;
    }
};
</script>

<template>
    <Card v-if="state !== 'loading'" class="mt-6">
        <div class="flex flex-wrap items-center justify-between gap-4">
            <div class="flex min-w-0 items-start gap-3">
                <span class="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
                    <BellRing class="h-4 w-4" aria-hidden="true" />
                </span>
                <div class="min-w-0">
                    <p class="text-sm font-medium text-text-primary">{{ t('notifications.push.title') }}</p>
                    <p class="mt-1 text-sm text-text-secondary">
                        <template v-if="homeScreen">{{ t('notifications.push.homeScreen') }}</template>
                        <template v-else-if="state === 'unsupported'">{{ t('notifications.push.unsupported') }}</template>
                        <template v-else-if="state === 'blocked'">{{ t('notifications.push.blocked') }}</template>
                        <template v-else-if="state === 'on'">{{ t('notifications.push.on') }}</template>
                        <template v-else>{{ t('notifications.push.off') }}</template>
                    </p>
                    <p v-if="failed" role="alert" class="mt-1 text-sm text-status-danger">{{ t('notifications.push.failed') }}</p>
                </div>
            </div>
            <Button
                v-if="!homeScreen && (state === 'on' || state === 'off')"
                :variant="state === 'on' ? 'secondary' : 'default'"
                size="sm"
                :loading="busy"
                :disabled="busy"
                @click="toggle"
            >
                {{ state === 'on' ? t('notifications.push.turnOff') : t('notifications.push.turnOn') }}
            </Button>
        </div>
    </Card>
</template>
