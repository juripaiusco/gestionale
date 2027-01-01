<script setup>
import { computed, watch } from 'vue';
import { Head, useForm } from '@inertiajs/vue3';
import SectionCard from '@/Components/Layout/SectionCard.vue';
import ResourceForm from '@/Components/ResourceForm.vue';

const props = defineProps({
    preventivo: { type: Object, default: null },
    clienti: { type: Array, required: true },
    contenitori: { type: Array, required: true },
    stati: { type: Object, required: true },
});

const editing = computed(() => Boolean(props.preventivo));
const pageTitle = computed(() => (editing.value ? 'Modifica preventivo' : 'Nuovo preventivo'));
const p = props.preventivo;

// `giorno` e non `data`: in useForm `data` è già il metodo form.data(). Al server arriva come `data`.
const form = useForm({
    cliente_id: p?.cliente_id ?? '',
    contenitore_id: p?.contenitore_id ?? '',
    numero: p?.numero ?? '',
    giorno: p?.data ?? new Date().toISOString().slice(0, 10),
    oggetto: p?.oggetto ?? '',
    importo: p?.importo ?? '',
    stato: p?.stato ?? 'bozza',
});

const clientiOptions = computed(() => props.clienti.map((cl) => ({ value: cl.id, label: cl.nome })));
const statiOptions = computed(() => Object.entries(props.stati).map(([value, label]) => ({ value, label })));

// Solo i contenitori del cliente scelto.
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
    form.transform(({ giorno, ...d }) => ({ ...d, data: giorno, contenitore_id: d.contenitore_id || null }));
    if (editing.value) {
        form.put(route('preventivi.update', props.preventivo.id));
    } else {
        form.post(route('preventivi.store'));
    }
}
</script>

<template>
    <div class="page-view">
        <Head :title="pageTitle" />
        <ResourceForm
            section="Preventivi"
            route-name="preventivi"
            :title="pageTitle"
            :record="preventivo?.numero"
            :saving="form.processing"
            @save="save"
        >
            <SectionCard title="Preventivo" subtitle="Offerta a un cliente: quando è accettata si collega al contenitore.">
                <div class="ui-form-grid">
                    <UiField id="pv-numero" label="Numero" required :error="form.errors.numero">
                        <UiInput v-model="form.numero" type="text" placeholder="P-2026-01" />
                    </UiField>
                    <UiField id="pv-data" label="Data" required :error="form.errors.data">
                        <UiDatepicker v-model="form.giorno" />
                    </UiField>
                    <UiField id="pv-cliente" label="Cliente" required wide :error="form.errors.cliente_id">
                        <UiSelect v-model="form.cliente_id" :options="clientiOptions" placeholder="— scegli —" />
                    </UiField>
                    <UiField id="pv-oggetto" label="Oggetto" required wide :error="form.errors.oggetto">
                        <UiInput v-model="form.oggetto" type="text" />
                    </UiField>
                    <UiField id="pv-importo" label="Importo" required :error="form.errors.importo">
                        <UiInput v-model="form.importo" type="number" min="0" step="0.01">
                            <template #suffix>€</template>
                        </UiInput>
                    </UiField>
                    <UiField id="pv-stato" label="Stato" required :error="form.errors.stato">
                        <UiSelect v-model="form.stato" :options="statiOptions" />
                    </UiField>
                    <UiField id="pv-cont" label="Contenitore" wide help="Il pacchetto o progetto nato dal preventivo." :error="form.errors.contenitore_id">
                        <UiSelect v-model="form.contenitore_id" :options="contenitoriOptions" />
                    </UiField>
                </div>
            </SectionCard>
        </ResourceForm>
    </div>
</template>
