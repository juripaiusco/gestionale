<script setup>
import { computed } from 'vue';
import { Head, useForm } from '@inertiajs/vue3';
import SectionCard from '@/Components/Layout/SectionCard.vue';
import ResourceForm from '@/Components/ResourceForm.vue';

const props = defineProps({
    servizio: { type: Object, default: null },
    tipi: { type: Object, required: true },
});

const editing = computed(() => Boolean(props.servizio));
const pageTitle = computed(() => (editing.value ? 'Modifica servizio' : 'Nuovo servizio'));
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

const tipiOptions = computed(() => Object.entries(props.tipi).map(([value, label]) => ({ value, label })));

function save() {
    if (editing.value) {
        form.put(route('servizi.update', props.servizio.id));
    } else {
        form.post(route('servizi.store'));
    }
}
</script>

<template>
    <div class="page-view">
        <Head :title="pageTitle" />
        <ResourceForm
            section="Servizi"
            route-name="servizi"
            :title="pageTitle"
            :editing="editing"
            :saving="form.processing"
            @save="save"
        />

        <form class="pl-form" @submit.prevent="save">
            <SectionCard title="Servizio" subtitle="Catalogo dei servizi che rivendi: hosting, domini, manutenzioni, licenze.">
                <div class="ui-form-grid">
                    <UiField id="sv-nome" label="Nome" required :error="form.errors.nome">
                        <UiInput v-model="form.nome" type="text" placeholder="es. Hosting condiviso" />
                    </UiField>
                    <UiField id="sv-tipo" label="Tipo" required :error="form.errors.tipo">
                        <UiSelect v-model="form.tipo" :options="tipiOptions" />
                    </UiField>
                    <UiField id="sv-nome-cl" label="Nome per il cliente" help="Come appare negli avvisi e nel link di pagamento." :error="form.errors.nome_cliente">
                        <UiInput v-model="form.nome_cliente" type="text" />
                    </UiField>
                    <UiField id="sv-forn" label="Fornitore" :error="form.errors.fornitore">
                        <UiInput v-model="form.fornitore" type="text" />
                    </UiField>
                    <UiField id="sv-costo" label="Costo annuo" required help="Quanto lo paghi al fornitore in un anno." :error="form.errors.costo">
                        <UiInput v-model="form.costo" type="number" min="0" step="0.01">
                            <template #suffix>€</template>
                        </UiInput>
                    </UiField>
                    <UiField id="sv-prezzo" label="Prezzo di listino" required help="Proposto nelle nuove righe di scadenza." :error="form.errors.prezzo">
                        <UiInput v-model="form.prezzo" type="number" min="0" step="0.01">
                            <template #suffix>€</template>
                        </UiInput>
                    </UiField>
                    <UiField id="sv-cond" label="Costo condiviso" help="Un solo costo ripartito tra i clienti che lo usano (es. un server)." :error="form.errors.costo_condiviso">
                        <UiSwitch v-model="form.costo_condiviso">Ripartito tra clienti</UiSwitch>
                    </UiField>
                    <UiField id="sv-mens" label="Costo mensile" help="Il fornitore lo addebita mese per mese (costo annuo ÷ 12)." :error="form.errors.costo_mensile">
                        <UiSwitch v-model="form.costo_mensile">Addebito mensile</UiSwitch>
                    </UiField>
                </div>
            </SectionCard>
            <button type="submit" hidden></button>
        </form>
    </div>
</template>
