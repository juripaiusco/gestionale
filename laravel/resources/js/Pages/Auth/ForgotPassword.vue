<script setup>
import { Head, Link, useForm } from '@inertiajs/vue3';
import GuestLayout from '../../Layouts/GuestLayout.vue';

defineProps({
    status: { type: String, default: null },
});

const form = useForm({
    email: '',
});

function submit() {
    form.post(route('password.email'));
}
</script>

<template>
    <GuestLayout title="Recupero accesso" code="AUTH // 02" telemetry-status="Nodo IT-01 · Reset canale">
        <Head title="Recupero accesso" />

        <form class="ui-stack" novalidate @submit.prevent="submit">
            <p class="auth-note">Inserisci la tua email per ricevere il link di ripristino.</p>

            <UiAlert v-if="status" variant="success" role="status">{{ status }}</UiAlert>

            <UiField id="email" label="Email" :error="form.errors.email">
                <UiInput
                    v-model="form.email"
                    type="email"
                    placeholder="nome@dominio.it"
                    autocomplete="username"
                    autofocus
                    required
                />
            </UiField>

            <div class="auth-actions ui-mt-4">
                <UiButton type="submit" variant="primary" :loading="form.processing">Invia link</UiButton>
                <UiButton :as="Link" :href="route('login')" variant="ghost">Accedi</UiButton>
            </div>
        </form>
    </GuestLayout>
</template>
