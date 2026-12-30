<script setup>
import { Head, Link, useForm } from '@inertiajs/vue3';
import { nextTick, ref } from 'vue';
import { useAuthEnterSubmit } from '../../Composables/useAuthEnterSubmit';
import GuestLayout from '../../Layouts/GuestLayout.vue';

defineProps({
    status: { type: String, default: null },
});

const formEl = ref(null);

const form = useForm({
    email: '',
});

const { runSubmit } = useAuthEnterSubmit(formEl, form, () => {
    form.post(route('password.email'), {
        onError: () => {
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
        :busy="form.processing"
        :fault="form.hasErrors"
        :done="status ? 'Link inviato, controlla la posta' : ''"
        fault-hint="Controlla l’email inserita"
    >
        <Head title="Recupero accesso" />

        <form ref="formEl" class="ui-feritoia-modulo" novalidate @submit.prevent="runSubmit">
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

            <p class="ui-feritoia-nota">Inserisci la tua email per ricevere il link di ripristino.</p>

            <div class="ui-feritoia-azioni">
                <UiButton type="submit" size="lg" :loading="form.processing">Invia link</UiButton>
            </div>

            <div class="ui-feritoia-altro">
                <Link :href="route('login')">Torna all’accesso</Link>
            </div>
        </form>
    </GuestLayout>
</template>
