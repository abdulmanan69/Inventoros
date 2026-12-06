<script setup>
/**
 * Layout for the signed-out pages (log in, reset password, two-factor...).
 * A brand panel beside the form on wide screens; on a phone only the form,
 * under a small logo.
 */
import LegalFooter from '@/Components/LegalFooter.vue';
import LanguageSwitcher from '@/Components/LanguageSwitcher.vue';
import ThemeToggle from '@/Components/Layout/ThemeToggle.vue';
import { Link, usePage } from '@inertiajs/vue3';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { Boxes, ScanLine, ReceiptText } from '@lucide/vue';

const { t } = useI18n();
const page = usePage();
const brandName = computed(() => page.props.brand?.name || '');

const points = computed(() => [
    { icon: Boxes, text: t('auth.guest.pointStock') },
    { icon: ScanLine, text: t('auth.guest.pointScan') },
    { icon: ReceiptText, text: t('auth.guest.pointCounter') },
]);
</script>

<template>
    <div class="flex min-h-screen bg-surface-base">
        <!-- Brand panel -->
        <aside class="guest-brand relative hidden w-[44%] max-w-xl flex-col justify-between overflow-hidden p-10 text-white lg:flex xl:p-14">
            <Link href="/" class="flex items-center gap-3 self-start rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
                <img src="/images/brand/logo.svg" alt="" class="h-10 w-10 rounded-lg ring-1 ring-white/25" />
                <span class="text-lg font-semibold tracking-tight">{{ brandName }}</span>
            </Link>

            <div>
                <span class="mb-6 block h-1 w-12 rounded-full bg-[#f5a524]" aria-hidden="true"></span>
                <p class="max-w-sm text-3xl font-semibold leading-tight tracking-tight xl:text-4xl">{{ t('auth.guest.tagline') }}</p>
                <ul class="mt-8 space-y-4">
                    <li v-for="point in points" :key="point.text" class="flex items-center gap-3 text-sm text-white/85">
                        <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-white/10">
                            <component :is="point.icon" :size="18" />
                        </span>
                        {{ point.text }}
                    </li>
                </ul>
            </div>

            <LegalFooter class="guest-brand-footer" />
        </aside>

        <!-- Form -->
        <div class="flex min-w-0 flex-1 flex-col bg-surface-canvas">
            <div class="flex items-center justify-between gap-2 px-4 py-3 sm:px-6">
                <Link href="/" class="flex items-center gap-2 rounded-md ds-focus-ring lg:invisible">
                    <img src="/images/brand/logo.svg" alt="" class="h-8 w-8 rounded-md" />
                    <span class="text-sm font-semibold text-text-primary">{{ brandName }}</span>
                </Link>
                <div class="flex items-center gap-1">
                    <LanguageSwitcher />
                    <ThemeToggle />
                </div>
            </div>

            <main class="flex flex-1 items-center justify-center px-4 py-8 sm:px-6">
                <div class="w-full max-w-sm">
                    <slot />
                </div>
            </main>

            <LegalFooter class="flex justify-center px-6 pb-6 lg:hidden" />
        </div>
    </div>
</template>

<style scoped>
/* The logo's navy, with a faint grid like shelving. */
.guest-brand {
    background-color: #16306b;
    background-image:
        linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px);
    background-size: 44px 44px;
}

.guest-brand-footer {
    color: rgba(255, 255, 255, 0.6);
}
</style>
