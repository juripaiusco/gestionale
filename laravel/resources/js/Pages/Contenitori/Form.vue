<script setup>
import { computed } from 'vue';
import { Head, useForm } from '@inertiajs/vue3';
import SectionCard from '@/Components/Layout/SectionCard.vue';
import ResourceForm from '@/Components/ResourceForm.vue';

const props = defineProps({
    contenitore: { type: Object, default: null },
    clienti: { type: Array, required: true },
    padri: { type: Array, required: true },
    tipi: { type: Object, required: true },
    stati: { type: Object, required: true },
});

const editing = computed(() => Boolean(props.contenitore));
const pageTitle = computed(() => (editing.value ? 'Modifica contenitore' : 'Nuovo contenitore'));
const c = props.contenitore;

const form = useForm({
    cliente_id: c?.cliente_id ?? '',
    parent_id: c?.parent_id ?? '',
    codice: c?.codice ?? '',
    tipo: c?.tipo ?? 'PKG',
    descrizione: c?.descrizione ?? '',
    stato: c?.stato ?? 'aperto',
    ore_vendute: c?.ore_vendute ?? '',
    importo: c?.importo ?? '',
    priorita: c?.priorita ?? '',
    data_inizio: c?.data_inizio ?? '',
    data_fine: c?.data_fine ?? '',
    note: c?.note ?? '',
});

const clientiOptions = computed(() => props.clienti.map((cl) => ({ value: cl.id, label: cl.nome })));
const tipiOptions = computed(() => Object.entries(props.tipi).map(([value, label]) => ({ value, label: `${label} (${value})` })));
const statiOptions = computed(() => Object.entries(props.stati).map(([value, label]) => ({ value, label })));
const padriOptions = computed(() => [{ value: '', label: '— nessuno —' }, ...props.padri.map((p) => ({ value: p.id, label: p.codice }))]);

// Codice proposto TIPO-ANNO-CLIENTE-01 finché l'utente non lo scrive a mano.
const suggerito = computed(() => {
    const cl = props.clienti.find((x) => x.id === Number(form.cliente_id));
    return cl ? `${form.tipo}-${new Date().getFullYear()}-${cl.codice}-01` : '';
});

function save() {
    form.transform((d) => ({
        ...d,
        codice: d.codice || suggerito.value,
        parent_id: d.parent_id || null,
        ore_vendute: d.ore_vendute === '' ? null : d.ore_vendute,
        importo: d.importo === '' ? null : d.importo,
        priorita: d.priorita === '' ? null : d.priorita,
        data_inizio: d.data_inizio || null,
        data_fine: d.data_fine || null,
    }));
    if (editing.value) {
        form.put(route('contenitori.update', props.contenitore.id));
    } else {
        form.post(route('contenitori.store'));
    }
}
</script>

<template>
    <div class="page-view">
        <Head :title="pageTitle" />
        <ResourceForm
            section="Contenitori"
            route-name="contenitori"
            :title="pageTitle"
            :record="contenitore?.codice"
            :saving="form.processing"
            @save="save"
        >
            <SectionCard title="Contenitore" subtitle="Pacchetto ore, progetto, abbonamento o intervento a cui si registrano le ore.">
                <div class="ui-form-grid">
                    <UiField id="ct-cliente" label="Cliente" required :error="form.errors.cliente_id">
                        <UiSelect v-model="form.cliente_id" :options="clientiOptions" placeholder="— scegli —" />
                    </UiField>
                    <UiField id="ct-tipo" label="Tipo" required :error="form.errors.tipo">
                        <UiSelect v-model="form.tipo" :options="tipiOptions" />
                    </UiField>
                    <UiField
                        id="ct-codice"
                        label="Codice"
                        required
                        wide
                        :help="suggerito && !form.codice ? `Se vuoto: ${suggerito}` : 'Es. PKG-2026-CLIENTE-01'"
                        :error="form.errors.codice"
                    >
                        <UiInput v-model="form.codice" type="text" autocomplete="off" :placeholder="suggerito" class="pl-input-upper" />
                    </UiField>
                    <UiField id="ct-descr" label="Descrizione" wide :error="form.errors.descrizione">
                        <UiInput v-model="form.descrizione" type="text" />
                    </UiField>
                    <UiField id="ct-stato" label="Stato" required :error="form.errors.stato">
                        <UiSelect v-model="form.stato" :options="statiOptions" />
                    </UiField>
                    <UiField id="ct-ore" label="Ore vendute" :error="form.errors.ore_vendute">
                        <UiInput v-model="form.ore_vendute" type="number" min="0" step="0.25">
                            <template #suffix>h</template>
                        </UiInput>
                    </UiField>
                    <UiField id="ct-importo" label="Importo" :error="form.errors.importo">
                        <UiInput v-model="form.importo" type="number" min="0" step="0.01">
                            <template #suffix>€</template>
                        </UiInput>
                    </UiField>
                    <UiField id="ct-priorita" label="Priorità" help="1 = più urgente (come nel registro)." :error="form.errors.priorita">
                        <UiInput v-model="form.priorita" type="number" min="1" max="9" step="1" />
                    </UiField>
                    <UiField id="ct-inizio" label="Data inizio" :error="form.errors.data_inizio">
                        <UiDatepicker v-model="form.data_inizio" />
                    </UiField>
                    <UiField id="ct-fine" label="Deadline / data fine" :error="form.errors.data_fine">
                        <UiDatepicker v-model="form.data_fine" />
                    </UiField>
                    <UiField id="ct-padre" label="Contenitore padre" wide help="Per gli interventi: le ore contano anche sul padre." :error="form.errors.parent_id">
                        <UiSelect v-model="form.parent_id" :options="padriOptions" />
                    </UiField>
                    <UiField id="ct-note" label="Note" wide :error="form.errors.note">
                        <UiTextarea v-model="form.note" :rows="4" />
                    </UiField>
                </div>
            </SectionCard>
        </ResourceForm>
    </div>
</template>
