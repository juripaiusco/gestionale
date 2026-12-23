<script setup>
import { Head, Link, useForm } from '@inertiajs/vue3';
import { nextTick, ref } from 'vue';
import { useAuthEnterSubmit } from '../../Composables/useAuthEnterSubmit';
import GuestLayout from '../../Layouts/GuestLayout.vue';

const showPw = ref(false);
const faultKey = ref(0);
const formEl = ref(null);

const form = useForm({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
});

const { runSubmit } = useAuthEnterSubmit(formEl, form, () => {
    form.post(route('register.store'), {
        onError: () => {
            faultKey.value++;
            nextTick(() => {
                formEl.value?.querySelector('[aria-invalid="true"]')?.focus({ preventScroll: true });
            });
        },
        onFinish: () => form.reset('password', 'password_confirmation'),
    });
}, ['name', 'email', 'password', 'password_confirmation']);
</script>

<template>
    <GuestLayout
        title="Primo accesso"
        readout="Benvenuto"
        hint="Crea il primo account"
        :busy="form.processing"
        :fault="form.hasErrors"
        :fault-key="faultKey"
        fault-readout="Non creato"
        fault-hint="Controlla i campi segnati"
    >
        <Head title="Primo accesso" />

        <form ref="formEl" class="ui-stack auth-form" novalidate @submit.prevent="runSubmit">
            <UiField id="name" label="Nome" :error="form.errors.name">
                <UiInput
                    v-model="form.name"
                    v-focus-wake
                    type="text"
                    placeholder="Nome e cognome"
                    autocomplete="name"
                    required
                    @update:model-value="form.clearErrors('name')"
                />
            </UiField>

            <UiField id="email" label="Email" :error="form.errors.email">
                <UiInput
                    v-model="form.email"
                    type="email"
                    placeholder="nome@dominio.it"
                    autocomplete="username"
                    required
                    @update:model-value="form.clearErrors('email')"
                />
            </UiField>

            <UiField id="password" label="Password" :error="form.errors.password">
                <UiInput
                    v-model="form.password"
                    :type="showPw ? 'text' : 'password'"
                    placeholder="Almeno 8 caratteri"
                    autocomplete="new-password"
                    required
                    @update:model-value="form.clearErrors('password')"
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

            <UiField id="password_confirmation" label="Conferma password" :error="form.errors.password_confirmation">
                <UiInput
                    v-model="form.password_confirmation"
                    :type="showPw ? 'text' : 'password'"
                    placeholder="Ripeti la password"
                    autocomplete="new-password"
                    required
                    @update:model-value="form.clearErrors('password_confirmation')"
                />
            </UiField>

            <div class="ui-device-keys auth-keys">
                <div class="ui-device-niche">
                    <button type="submit" class="ui-device-key is-ptt" :disabled="form.processing" :aria-busy="form.processing">Crea account</button>
                </div>
                <div class="ui-device-niche">
                    <Link :href="route('login')" class="ui-device-key">Torna all’accesso</Link>
                </div>
            </div>
        </form>
    </GuestLayout>
</template>
