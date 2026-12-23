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
        readout="Recupero"
        hint="Ti mandiamo un link via email"
        :busy="form.processing"
        :fault="form.hasErrors"
        :fault-key="faultKey"
        fault-readout="Non inviato"
        fault-hint="Controlla l’email inserita"
    >
        <Head title="Recupero accesso" />

        <form ref="formEl" class="ui-stack auth-form" novalidate @submit.prevent="runSubmit">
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

            <div class="ui-device-keys auth-keys">
                <div class="ui-device-niche">
                    <button type="submit" class="ui-device-key is-ptt" :disabled="form.processing" :aria-busy="form.processing">Invia link</button>
                </div>
                <div class="ui-device-niche">
                    <Link :href="route('login')" class="ui-device-key">Torna all’accesso</Link>
                </div>
            </div>
        </form>
    </GuestLayout>
</template>
