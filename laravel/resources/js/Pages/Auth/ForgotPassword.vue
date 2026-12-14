<script setup>
import { Head, Link, useForm } from '@inertiajs/vue3';
import { nextTick, ref } from 'vue';
import { useAuthEnterSubmit } from '../../Composables/useAuthEnterSubmit';
import GuestLayout from '../../Layouts/GuestLayout.vue';

defineProps({
    status: { type: String, default: null },
});

const faultKey = ref(0);
const formEl = ref(null);

const form = useForm({
    email: '',
});

const { runSubmit } = useAuthEnterSubmit(formEl, form, () => {
    form.post(route('password.email'), {
        onError: () => {
            faultKey.value++;
            nextTick(() => {
                formEl.value?.querySelector('[aria-invalid="true"]')?.focus({ preventScroll: true });
            });
        },
    });
}, ['email']);
</script>

<template>
    <GuestLayout
        title="Recupero accesso"
        code="AUTH // 02"
        telemetry-status="Nodo IT-01 · Reset canale"
        :fault="form.hasErrors"
        :fault-key="faultKey"
        fault-code="AUTH // ERR"
        fault-status="Richiesta respinta · Verifica email"
    >
        <Head title="Recupero accesso" />

        <form ref="formEl" class="ui-stack" novalidate @submit.prevent="runSubmit">
            <p class="auth-note">Inserisci la tua email per ricevere il link di ripristino.</p>

            <UiAlert v-if="status" variant="success" role="status">{{ status }}</UiAlert>

            <UiField id="email" label="Email" :error="form.errors.email">
                <UiInput
                    v-model="form.email"
                    v-focus-wake
                    type="email"
                    placeholder="nome@dominio.it"
                    autocomplete="username"
                    required
                    @update:model-value="form.clearErrors('email')"
                />
            </UiField>

            <div class="auth-actions ui-mt-4">
                <UiButton type="submit" variant="primary" :loading="form.processing">Invia link</UiButton>
                <UiButton :as="Link" :href="route('login')" variant="ghost">Accedi</UiButton>
            </div>
        </form>
    </GuestLayout>
</template>
