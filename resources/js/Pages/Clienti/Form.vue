<script setup>
import { computed } from 'vue';
import { Head, useForm, usePage } from '@inertiajs/vue3';
import AppLayout from '@/Layouts/AppLayout.vue';
import SectionCard from '@/Components/Layout/SectionCard.vue';
import FieldRow from '@/Components/UI/FieldRow.vue';
import ResourceForm from '@/Components/ResourceForm.vue';

const props = defineProps({
    cliente: { type: Object, default: null },
});

const userName = computed(() => usePage().props.auth?.user?.name ?? '');
const editing = computed(() => Boolean(props.cliente));

const form = useForm({
    nome: props.cliente?.nome ?? '',
    codice: props.cliente?.codice ?? '',
    email: props.cliente?.email ?? '',
    telefono: props.cliente?.telefono ?? '',
    partita_iva: props.cliente?.partita_iva ?? '',
    note: props.cliente?.note ?? '',
});

function save() {
    if (editing.value) form.put(route('clienti.update', props.cliente.id));
    else form.post(route('clienti.store'));
}
</script>

<template>
    <Head :title="editing ? 'Modifica cliente' : 'Nuovo cliente'" />
    <AppLayout current="clienti" :user="userName">
        <template #page-header>
            <ResourceForm section="Clienti" route-name="clienti" :editing="editing" :saving="form.processing" @save="save" />
        </template>

        <form class="acc-content" style="max-width: 40rem" @submit.prevent="save">
            <SectionCard title="Cliente" subtitle="Anagrafica di base. Il codice è la sigla usata nei codici contenitore.">
                <FieldRow id="cl-nome" label="Nome *" :error="form.errors.nome">
                    <input id="cl-nome" v-model="form.nome" class="control" type="text" autocomplete="off" />
                </FieldRow>
                <FieldRow id="cl-codice" label="Codice *" help="Solo lettere e numeri, es. MODELPLANET" :error="form.errors.codice">
                    <input id="cl-codice" v-model="form.codice" class="control" type="text" autocomplete="off" style="text-transform: uppercase" />
                </FieldRow>
                <div class="acc-field-row">
                    <FieldRow id="cl-email" label="Email" :error="form.errors.email">
                        <input id="cl-email" v-model="form.email" class="control" type="email" />
                    </FieldRow>
                    <FieldRow id="cl-tel" label="Telefono" :error="form.errors.telefono">
                        <input id="cl-tel" v-model="form.telefono" class="control" type="tel" />
                    </FieldRow>
                </div>
                <FieldRow id="cl-piva" label="Partita IVA" :error="form.errors.partita_iva">
                    <input id="cl-piva" v-model="form.partita_iva" class="control" type="text" />
                </FieldRow>
                <FieldRow id="cl-note" label="Note" :error="form.errors.note" style="margin-bottom: 0">
                    <textarea id="cl-note" v-model="form.note" class="control" rows="4"></textarea>
                </FieldRow>
            </SectionCard>
            <button type="submit" hidden></button>
        </form>
    </AppLayout>
</template>
