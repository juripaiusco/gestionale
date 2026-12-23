<script setup>
import { Head, Link, useForm } from '@inertiajs/vue3';
import { nextTick, ref } from 'vue';
import { useAuthEnterSubmit } from '../../Composables/useAuthEnterSubmit';
import GuestLayout from '../../Layouts/GuestLayout.vue';

defineProps({
    status: { type: String, default: null },
    canResetPassword: { type: Boolean, default: false },
    canRegister: { type: Boolean, default: false },
    canPasskey: { type: Boolean, default: false },
});

const showPw = ref(false);
const faultKey = ref(0);
const formEl = ref(null);

const form = useForm({
    email: '',
    password: '',
    remember: true,
});

function focusAfterError() {
    nextTick(() => {
        const selector = form.email ? '#password' : '#email';
        formEl.value?.querySelector(selector)?.focus({ preventScroll: true });
    });
}

const { runSubmit } = useAuthEnterSubmit(formEl, form, () => {
    form.post(route('login'), {
        onError: () => {
            faultKey.value++;
            focusAfterError();
        },
        onFinish: () => form.reset('password'),
    });
}, ['email', 'password']);
</script>

<template>
    <GuestLayout
        title="Area riservata"
        readout="Pronto"
        hint="Inserisci email e password"
        :busy="form.processing"
        :fault="form.hasErrors"
        :fault-key="faultKey"
        fault-readout="Accesso negato"
        fault-hint="Email o password non corrette"
    >
        <Head title="Area riservata" />

        <form ref="formEl" class="ui-stack auth-form" novalidate @submit.prevent="runSubmit">
            <span class="ui-sr-only" role="alert" aria-live="assertive">
                {{ form.hasErrors ? 'Accesso negato. Verifica le credenziali.' : '' }}
            </span>

            <UiAlert v-if="status" variant="success" role="status">{{ status }}</UiAlert>

            <UiField id="email" label="Email">
                <UiInput
                    v-model="form.email"
                    v-focus-wake
                    name="email"
                    type="email"
                    placeholder="nome@dominio.it"
                    :autocomplete="canPasskey ? 'username webauthn' : 'username'"
                    :invalid="form.hasErrors"
                    required
                    @update:model-value="form.clearErrors()"
                />
            </UiField>

            <UiField id="password" label="Password">
                <UiInput
                    v-model="form.password"
                    name="password"
                    :type="showPw ? 'text' : 'password'"
                    autocomplete="current-password"
                    :invalid="form.hasErrors"
                    required
                    @update:model-value="form.clearErrors()"
                >
                    <template #suffix>
                        <button
                            type="button"
                            class="auth-pw-toggle"
                            :aria-label="showPw ? 'Nascondi password' : 'Mostra password'"
                            :aria-pressed="showPw"
                            @click="showPw = !showPw"
                        >
                            <svg v-if="showPw" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">
                                <path d="M2 2l12 12" />
                                <path d="M6.6 6.6a2 2 0 0 0 2.8 2.8" />
                                <path d="M1.5 8s2.4-4.5 6.5-4.5c1.2 0 2.3.4 3.2 1M14.5 8s-2.4 4.5-6.5 4.5c-1.2 0-2.3-.4-3.2-1" />
                            </svg>
                            <svg v-else viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">
                                <path d="M1.5 8s2.4-4.5 6.5-4.5S14.5 8 14.5 8 12.1 12.5 8 12.5 1.5 8 1.5 8Z" />
                                <circle cx="8" cy="8" r="2" />
                            </svg>
                        </button>
                    </template>
                </UiInput>
            </UiField>

            <UiCheckbox v-model="form.remember">Ricordami</UiCheckbox>

            <div class="ui-device-keys auth-keys" :class="{ 'has-passkey': canPasskey }">
                <div v-if="canPasskey" class="ui-device-niche">
                    <button type="button" class="ui-device-key" aria-label="Accedi con passkey">Passkey</button>
                </div>
                <div class="ui-device-niche">
                    <button type="submit" class="ui-device-key is-ptt" :disabled="form.processing" :aria-busy="form.processing">Accedi</button>
                </div>
                <div v-if="canResetPassword" class="ui-device-niche">
                    <Link :href="route('password.request')" class="ui-device-key">Password dimenticata?</Link>
                </div>
            </div>

            <div v-if="canRegister" class="auth-secondary">
                <Link :href="route('register')" class="ui-link ui-small">Crea il primo account</Link>
            </div>
        </form>
    </GuestLayout>
</template>
