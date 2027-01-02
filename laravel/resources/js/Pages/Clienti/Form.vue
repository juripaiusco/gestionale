<script setup>
import { computed } from 'vue';
import { Head, useForm } from '@inertiajs/vue3';
import SectionCard from '@/Components/Layout/SectionCard.vue';
import ResourceForm from '@/Components/ResourceForm.vue';

const props = defineProps({
    cliente: { type: Object, default: null },
});

const editing = computed(() => Boolean(props.cliente));
const pageTitle = computed(() => (editing.value ? 'Modifica cliente' : 'Nuovo cliente'));

const form = useForm({
    nome: props.cliente?.nome ?? '',
    ragione_sociale: props.cliente?.ragione_sociale ?? '',
    codice: props.cliente?.codice ?? '',
    referente: props.cliente?.referente ?? '',
    email: props.cliente?.email ?? '',
    telefono: props.cliente?.telefono ?? '',
    partita_iva: props.cliente?.partita_iva ?? '',
    note: props.cliente?.note ?? '',
});

function save() {
    if (editing.value) {
        form.put(route('clienti.update', props.cliente.id));
    } else {
        form.post(route('clienti.store'));
    }
}
</script>

<template>
    <div class="page-view">
        <Head :title="pageTitle" />
        <ResourceForm
            section="Clienti"
            route-name="clienti"
            :title="pageTitle"
            :record="cliente?.nome"
            :saving="form.processing"
            @save="save"
        >
            <SectionCard title="Cliente" subtitle="Anagrafica di base. Il codice è la sigla usata nei codici contenitore.">
                <div class="ui-form-grid">
                    <UiField id="cl-nome" label="Nome" required wide :error="form.errors.nome">
                        <UiInput v-model="form.nome" type="text" autocomplete="off" />
                    </UiField>
                    <UiField id="cl-ragione" label="Ragione sociale" wide :error="form.errors.ragione_sociale">
                        <UiInput v-model="form.ragione_sociale" type="text" />
                    </UiField>
                    <UiField id="cl-codice" label="Codice" required help="Solo lettere e numeri, es. BIANCHI" :error="form.errors.codice">
                        <UiInput v-model="form.codice" type="text" autocomplete="off" class="pl-input-upper" />
                    </UiField>
                    <UiField id="cl-piva" label="Partita IVA" :error="form.errors.partita_iva">
                        <UiInput v-model="form.partita_iva" type="text" />
                    </UiField>
                    <UiField id="cl-referente" label="Referente" wide :error="form.errors.referente">
                        <UiInput v-model="form.referente" type="text" />
                    </UiField>
                    <UiField id="cl-email" label="Email" :error="form.errors.email">
                        <UiInput v-model="form.email" type="email" />
                    </UiField>
                    <UiField id="cl-tel" label="Telefono" :error="form.errors.telefono">
                        <UiInput v-model="form.telefono" type="tel" />
                    </UiField>
                    <UiField id="cl-note" label="Note" wide :error="form.errors.note">
                        <UiTextarea v-model="form.note" :rows="4" />
                    </UiField>
                </div>
            </SectionCard>
        </ResourceForm>
    </div>
</template>
