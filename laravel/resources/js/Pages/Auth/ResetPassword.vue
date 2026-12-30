<script setup>
import { Head, Link, useForm } from '@inertiajs/vue3';
import { nextTick, ref } from 'vue';
import { useAuthEnterSubmit } from '../../Composables/useAuthEnterSubmit';
import GuestLayout from '../../Layouts/GuestLayout.vue';

const props = defineProps({
    email: { type: String, required: true },
    token: { type: String, required: true },
});

const showPw = ref(false);
const formEl = ref(null);

const form = useForm({
    token: props.token,
    email: props.email,
    password: '',
    password_confirmation: '',
});

const { runSubmit } = useAuthEnterSubmit(formEl, form, () => {
    form.post(route('password.update'), {
        onError: () => {
            nextTick(() => {
                formEl.value?.querySelector('[aria-invalid="true"]')?.focus({ preventScroll: true });
            });
        },
        onFinish: () => form.reset('password', 'password_confirmation'),
    });
}, ['password', 'password_confirmation']);
</script>

<template>
    <GuestLayout
        title="Nuova password"
        :busy="form.processing"
        :fault="form.hasErrors"
        :fault-hint="form.errors.email || 'Controlla i campi segnati'"
    >
        <Head title="Nuova password" />

        <form ref="formEl" class="ui-feritoia-modulo" novalidate @submit.prevent="runSubmit">
            <UiField id="password" label="Nuova password" :error="form.errors.password">
                <UiInput
                    v-model="form.password"
                    v-focus-wake
                    :type="showPw ? 'text' : 'password'"
                    placeholder="Almeno 8 caratteri"
                    autocomplete="new-password"
                    required
                    @update:model-value="form.clearErrors('password', 'email')"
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

            <p class="ui-feritoia-nota">Nuova password per <span class="ui-mono">{{ email }}</span></p>

            <div class="ui-feritoia-azioni">
                <UiButton type="submit" size="lg" :loading="form.processing">Salva password</UiButton>
            </div>

            <div class="ui-feritoia-altro">
                <Link :href="route('login')">Torna all’accesso</Link>
            </div>
        </form>
    </GuestLayout>
</template>
