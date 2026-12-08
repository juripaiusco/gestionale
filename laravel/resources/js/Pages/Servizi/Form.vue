<script setup>
import { computed } from 'vue';
import { Head, useForm, usePage } from '@inertiajs/vue3';
import AppLayout from '@/Layouts/AppLayout.vue';
import SectionCard from '@/Components/Layout/SectionCard.vue';
import FieldRow from '@/Components/UI/FieldRow.vue';
import ResourceForm from '@/Components/ResourceForm.vue';
import ToggleSwitch from '@/Components/UI/ToggleSwitch.vue';

const props = defineProps({
    servizio: { type: Object, default: null },
    tipi: { type: Object, required: true },
});

const userName = computed(() => usePage().props.auth?.user?.name ?? '');
const editing = computed(() => Boolean(props.servizio));
const s = props.servizio;

const form = useForm({
    nome: s?.nome ?? '',
    nome_cliente: s?.nome_cliente ?? '',
    tipo: s?.tipo ?? 'hosting',
    fornitore: s?.fornitore ?? '',
    costo: s?.costo ?? 0,
    prezzo: s?.prezzo ?? 0,
    costo_condiviso: s?.costo_condiviso ?? false,
    costo_mensile: s?.costo_mensile ?? false,
});

function save() {
    if (editing.value) form.put(route('servizi.update', props.servizio.id));
    else form.post(route('servizi.store'));
}
</script>

<template>
    <Head :title="editing ? 'Modifica servizio' : 'Nuovo servizio'" />
    <AppLayout current="servizi" :user="userName">
        <template #page-header>
            <ResourceForm section="Servizi" route-name="servizi" :editing="editing" :saving="form.processing" @save="save" />
        </template>

        <form class="acc-content" style="max-width: 40rem" @submit.prevent="save">
            <SectionCard title="Servizio" subtitle="Catalogo dei servizi che rivendi: hosting, domini, manutenzioni, licenze.">
                <div class="acc-field-row">
                    <FieldRow id="sv-nome" label="Nome *" :error="form.errors.nome">
                        <input id="sv-nome" v-model="form.nome" class="control" type="text" placeholder="es. Hosting condiviso" />
                    </FieldRow>
                    <FieldRow id="sv-tipo" label="Tipo *" :error="form.errors.tipo">
                        <select id="sv-tipo" v-model="form.tipo" class="control">
                            <option v-for="(label, id) in tipi" :key="id" :value="id">{{ label }}</option>
                        </select>
                    </FieldRow>
                </div>
                <div class="acc-field-row">
                    <FieldRow id="sv-nome-cl" label="Nome per il cliente" help="Come appare negli avvisi e nel link di pagamento." :error="form.errors.nome_cliente">
                        <input id="sv-nome-cl" v-model="form.nome_cliente" class="control" type="text" />
                    </FieldRow>
                    <FieldRow id="sv-forn" label="Fornitore" :error="form.errors.fornitore">
                        <input id="sv-forn" v-model="form.fornitore" class="control" type="text" />
                    </FieldRow>
                </div>
                <div class="acc-field-row">
                    <FieldRow id="sv-costo" label="Costo annuo (€) *" help="Quanto lo paghi al fornitore in un anno." :error="form.errors.costo">
                        <input id="sv-costo" v-model="form.costo" class="control" type="number" min="0" step="0.01" />
                    </FieldRow>
                    <FieldRow id="sv-prezzo" label="Prezzo di listino (€) *" help="Proposto nelle nuove righe di scadenza." :error="form.errors.prezzo">
                        <input id="sv-prezzo" v-model="form.prezzo" class="control" type="number" min="0" step="0.01" />
                    </FieldRow>
                </div>
                <div class="acc-field-row">
                    <FieldRow id="sv-cond" label="Costo condiviso" help="Un solo costo ripartito tra i clienti che lo usano (es. un server)." :error="form.errors.costo_condiviso" style="margin-bottom: 0">
                        <ToggleSwitch id="sv-cond" v-model="form.costo_condiviso" />
                    </FieldRow>
                    <FieldRow id="sv-mens" label="Costo mensile" help="Il fornitore lo addebita mese per mese (costo annuo ÷ 12)." :error="form.errors.costo_mensile" style="margin-bottom: 0">
                        <ToggleSwitch id="sv-mens" v-model="form.costo_mensile" />
                    </FieldRow>
                </div>
            </SectionCard>
            <button type="submit" hidden></button>
        </form>
    </AppLayout>
</template>
