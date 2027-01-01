<script setup>
import { computed, watch } from 'vue';
import { Head, useForm } from '@inertiajs/vue3';
import SectionCard from '@/Components/Layout/SectionCard.vue';
import ResourceForm from '@/Components/ResourceForm.vue';

const props = defineProps({
    fattura: { type: Object, default: null },
    clienti: { type: Array, required: true },
    contenitori: { type: Array, required: true },
    iva: { type: Number, required: true },
});

const editing = computed(() => Boolean(props.fattura));
const pageTitle = computed(() => (editing.value ? 'Modifica fattura' : 'Nuova fattura'));
const f = props.fattura;

// `giorno` e non `data`: in useForm `data` è già il metodo form.data(). Al server arriva come `data`.
const form = useForm({
    cliente_id: f?.cliente_id ?? '',
    contenitore_id: f?.contenitore_id ?? '',
    numero: f?.numero ?? '',
    bozza: f?.bozza ?? false,
    giorno: f?.data ?? new Date().toISOString().slice(0, 10),
    scadenza: f?.scadenza ?? '',
    importo: f?.importo ?? '',
    aliquota_iva: f?.aliquota_iva ?? props.iva,
    pagata_il: f?.pagata_il ?? '',
});

const euro = (n) => Number(n ?? 0).toLocaleString('it-IT', { style: 'currency', currency: 'EUR' });
const totale = computed(() => Math.round((Number(form.importo) || 0) * (100 + (Number(form.aliquota_iva) || 0))) / 100);

const clientiOptions = computed(() => props.clienti.map((cl) => ({ value: cl.id, label: cl.nome })));
const contenitoriCliente = computed(() => props.contenitori.filter((c) => c.cliente_id === Number(form.cliente_id)));
const contenitoriOptions = computed(() => [
    { value: '', label: '— nessuno —' },
    ...contenitoriCliente.value.map((c) => ({ value: c.id, label: c.codice })),
]);

// Cambiando cliente, il contenitore scelto prima non è più valido.
watch(
    () => form.cliente_id,
    () => {
        if (!contenitoriCliente.value.some((c) => c.id === Number(form.contenitore_id))) {
            form.contenitore_id = '';
        }
    },
);

function save() {
    form.transform(({ giorno, ...d }) => ({
        ...d,
        data: giorno,
        contenitore_id: d.contenitore_id || null,
        scadenza: d.scadenza || null,
        pagata_il: d.pagata_il || null,
    }));
    if (editing.value) {
        form.put(route('fatture.update', props.fattura.id));
    } else {
        form.post(route('fatture.store'));
    }
}
</script>

<template>
    <div class="page-view">
        <Head :title="pageTitle" />
        <ResourceForm
            section="Fatture"
            route-name="fatture"
            :title="pageTitle"
            :record="fattura?.numero"
            :saving="form.processing"
            @save="save"
        >
            <SectionCard title="Fattura" subtitle="Registro delle fatture emesse (oggi da FattureInCloud) e del loro incasso.">
                <div class="ui-form-grid">
                    <UiField id="ft-numero" label="Numero" required :error="form.errors.numero">
                        <UiInput v-model="form.numero" type="text" placeholder="F-2026-01" />
                    </UiField>
                    <UiField id="ft-data" label="Data" required :error="form.errors.data">
                        <UiDatepicker v-model="form.giorno" />
                    </UiField>
                    <UiField
                        id="ft-bozza"
                        label="Da emettere"
                        wide
                        help="Bozza con numero provvisorio (es. dall'autorinnovo): emettila su FattureInCloud, poi metti il numero vero e togli la spunta."
                        :error="form.errors.bozza"
                    >
                        <UiSwitch v-model="form.bozza">Bozza in attesa di emissione</UiSwitch>
                    </UiField>
                    <UiField id="ft-cliente" label="Cliente" required :error="form.errors.cliente_id">
                        <UiSelect v-model="form.cliente_id" :options="clientiOptions" placeholder="— scegli —" />
                    </UiField>
                    <UiField id="ft-cont" label="Contenitore" :error="form.errors.contenitore_id">
                        <UiSelect v-model="form.contenitore_id" :options="contenitoriOptions" />
                    </UiField>
                    <UiField id="ft-importo" label="Imponibile" required :error="form.errors.importo">
                        <UiInput v-model="form.importo" type="number" min="0" step="0.01">
                            <template #suffix>€</template>
                        </UiInput>
                    </UiField>
                    <UiField id="ft-iva" label="IVA" required :help="`Totale: ${euro(totale)}`" :error="form.errors.aliquota_iva">
                        <UiInput v-model="form.aliquota_iva" type="number" min="0" max="100" step="0.01">
                            <template #suffix>%</template>
                        </UiInput>
                    </UiField>
                    <UiField id="ft-scad" label="Scadenza pagamento" :error="form.errors.scadenza">
                        <UiDatepicker v-model="form.scadenza" />
                    </UiField>
                    <UiField id="ft-pagata" label="Pagata il" help="Vuoto finché non è incassata." :error="form.errors.pagata_il">
                        <UiDatepicker v-model="form.pagata_il" />
                    </UiField>
                </div>
            </SectionCard>
        </ResourceForm>
    </div>
</template>
