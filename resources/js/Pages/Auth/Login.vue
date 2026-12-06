<script setup>
import Checkbox from '@/Components/Checkbox.vue';
import GuestLayout from '@/Layouts/GuestLayout.vue';
import InputError from '@/Components/InputError.vue';
import { Head, Link, useForm } from '@inertiajs/vue3';
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { Eye, EyeOff, LoaderCircle } from '@lucide/vue';

const { t } = useI18n();

defineProps({
    canResetPassword: {
        type: Boolean,
    },
    status: {
        type: String,
    },
});

const form = useForm({
    email: '',
    password: '',
    remember: false,
});

const showPassword = ref(false);

const submit = () => {
    form.post(route('login'), {
        onFinish: () => form.reset('password'),
    });
};

const fieldLabel = 'mb-1.5 block text-sm font-medium text-text-primary';
const fieldInput = 'block h-11 w-full rounded-md border border-border-subtle bg-surface-base px-3 text-sm text-text-primary shadow-sm placeholder:text-text-tertiary focus:border-brand focus:ring-brand';
</script>

<template>
    <GuestLayout>
        <Head :title="t('auth.login.title')" />

        <h1 class="text-2xl font-semibold tracking-tight text-text-primary">{{ t('auth.login.heading') }}</h1>
        <p class="mt-1 text-sm text-text-secondary">{{ t('auth.login.subtitle') }}</p>

        <div v-if="status" class="mt-4 rounded-md bg-status-success/10 p-3 text-sm font-medium text-status-success" role="status">
            {{ status }}
        </div>

        <form class="mt-8 space-y-5" @submit.prevent="submit">
            <div>
                <label for="email" :class="fieldLabel">{{ t('auth.login.email') }}</label>
                <input
                    id="email"
                    v-model="form.email"
                    type="email"
                    :class="fieldInput"
                    required
                    autofocus
                    autocomplete="username"
                    placeholder="you@example.com"
                />
                <InputError class="mt-2" :message="form.errors.email" />
            </div>

            <div>
                <div class="mb-1.5 flex items-center justify-between">
                    <label for="password" class="block text-sm font-medium text-text-primary">{{ t('auth.login.password') }}</label>
                    <Link
                        v-if="canResetPassword"
                        :href="route('password.request')"
                        class="rounded-md text-xs font-medium text-brand hover:text-brand-hover ds-focus-ring"
                    >
                        {{ t('auth.login.forgotPassword') }}
                    </Link>
                </div>
                <div class="relative">
                    <input
                        id="password"
                        v-model="form.password"
                        :type="showPassword ? 'text' : 'password'"
                        :class="[fieldInput, 'pe-11']"
                        required
                        autocomplete="current-password"
                    />
                    <button
                        type="button"
                        class="absolute inset-y-0 end-0 flex w-11 items-center justify-center rounded-e-md text-text-tertiary hover:text-text-primary ds-focus-ring"
                        :aria-label="showPassword ? t('auth.login.hidePassword') : t('auth.login.showPassword')"
                        :aria-pressed="showPassword"
                        @click="showPassword = !showPassword"
                    >
                        <EyeOff v-if="showPassword" :size="17" />
                        <Eye v-else :size="17" />
                    </button>
                </div>
                <InputError class="mt-2" :message="form.errors.password" />
            </div>

            <label class="flex items-center">
                <Checkbox name="remember" v-model:checked="form.remember" />
                <span class="ms-2 text-sm text-text-secondary">{{ t('auth.login.rememberMe') }}</span>
            </label>

            <button
                type="submit"
                class="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-brand-solid text-sm font-semibold text-brand-solid-foreground transition-colors hover:bg-brand-solid-hover disabled:opacity-60 ds-focus-ring"
                :disabled="form.processing"
            >
                <LoaderCircle v-if="form.processing" :size="16" class="animate-spin" />
                {{ t('auth.login.submit') }}
            </button>
        </form>
    </GuestLayout>
</template>
