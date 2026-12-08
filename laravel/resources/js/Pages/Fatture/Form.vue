<script setup>
import { computed, watch } from 'vue';
import { Head, useForm, usePage } from '@inertiajs/vue3';
import AppLayout from '@/Layouts/AppLayout.vue';
import SectionCard from '@/Components/Layout/SectionCard.vue';
import FieldRow from '@/Components/UI/FieldRow.vue';
import ResourceForm from '@/Components/ResourceForm.vue';
import ToggleSwitch from '@/Components/UI/ToggleSwitch.vue';

const props = defineProps({
    fattura: { type: Object, default: null },
    clienti: { type: Array, required: true },
    contenitori: { type: Array, required: true },
    iva: { type: Number, required: true },
});

const userName = computed(() => usePage().props.auth?.user?.name ?? '');
const editing = computed(() => Boolean(props.fattura));
const f = props.fattura;

const form = useForm({
    cliente_id: f?.cliente_id ?? '',
    contenitore_id: f?.contenitore_id ?? '',
    numero: f?.numero ?? '',
    bozza: f?.bozza ?? false,
    data: f?.data ?? new Date().toISOString().slice(0, 10),
    scadenza: f?.scadenza ?? '',
    importo: f?.importo ?? '',
    aliquota_iva: f?.aliquota_iva ?? props.iva,
    pagata_il: f?.pagata_il ?? '',
});

const euro = (n) => Number(n ?? 0).toLocaleString('it-IT', { style: 'currency', currency: 'EUR' });
const totale = computed(() => Math.round((Number(form.importo) || 0) * (100 + (Number(form.aliquota_iva) || 0))) / 100);

const contenitoriCliente = computed(() => props.contenitori.filter((c) => c.cliente_id === Number(form.cliente_id)));

// Cambiando cliente, il contenitore scelto prima non è più valido.
watch(
    () => form.cliente_id,
    () => {
        if (!contenitoriCliente.value.some((c) => c.id === Number(form.contenitore_id))) form.contenitore_id = '';
    },
);

function save() {
    form.transform((d) => ({
        ...d,
        contenitore_id: d.contenitore_id || null,
        scadenza: d.scadenza || null,
        pagata_il: d.pagata_il || null,
    }));
    if (editing.value) form.put(route('fatture.update', props.fattura.id));
    else form.post(route('fatture.store'));
}
</script>

<template>
    <Head :title="editing ? 'Modifica fattura' : 'Nuova fattura'" />
    <AppLayout current="fatture" :user="userName">
        <template #page-header>
            <ResourceForm section="Fatture" route-name="fatture" :editing="editing" :saving="form.processing" @save="save" />
        </template>

        <form class="acc-content" style="max-width: 40rem" @submit.prevent="save">
            <SectionCard title="Fattura" subtitle="Registro delle fatture emesse (oggi da FattureInCloud) e del loro incasso.">
                <div class="acc-field-row">
                    <FieldRow id="ft-numero" label="Numero *" :error="form.errors.numero">
                        <input id="ft-numero" v-model="form.numero" class="control" type="text" placeholder="F-2026-01" />
                    </FieldRow>
                    <FieldRow id="ft-data" label="Data *" :error="form.errors.data">
                        <input id="ft-data" v-model="form.data" class="control" type="date" />
                    </FieldRow>
                </div>
                <FieldRow id="ft-bozza" label="Da emettere" help="Bozza con numero provvisorio (es. dall'autorinnovo): emettila su FattureInCloud, poi metti il numero vero e togli la spunta." :error="form.errors.bozza">
                    <ToggleSwitch id="ft-bozza" v-model="form.bozza" />
                </FieldRow>
                <FieldRow id="ft-cliente" label="Cliente *" :error="form.errors.cliente_id">
                    <select id="ft-cliente" v-model="form.cliente_id" class="control">
                        <option value="">— scegli —</option>
                        <option v-for="cl in clienti" :key="cl.id" :value="cl.id">{{ cl.nome }}</option>
                    </select>
                </FieldRow>
                <FieldRow id="ft-cont" label="Contenitore" :error="form.errors.contenitore_id">
                    <select id="ft-cont" v-model="form.contenitore_id" class="control">
                        <option value="">— nessuno —</option>
                        <option v-for="c in contenitoriCliente" :key="c.id" :value="c.id">{{ c.codice }}</option>
                    </select>
                </FieldRow>
                <div class="acc-field-row">
                    <FieldRow id="ft-importo" label="Imponibile (€) *" :error="form.errors.importo">
                        <input id="ft-importo" v-model="form.importo" class="control" type="number" min="0" step="0.01" />
                    </FieldRow>
                    <FieldRow id="ft-iva" label="IVA (%) *" :help="`Totale: ${euro(totale)}`" :error="form.errors.aliquota_iva">
                        <input id="ft-iva" v-model="form.aliquota_iva" class="control" type="number" min="0" max="100" step="0.01" />
                    </FieldRow>
                </div>
                <div class="acc-field-row">
                    <FieldRow id="ft-scad" label="Scadenza pagamento" :error="form.errors.scadenza" style="margin-bottom: 0">
                        <input id="ft-scad" v-model="form.scadenza" class="control" type="date" />
                    </FieldRow>
                    <FieldRow id="ft-pagata" label="Pagata il" help="Vuoto finché non è incassata." :error="form.errors.pagata_il" style="margin-bottom: 0">
                        <input id="ft-pagata" v-model="form.pagata_il" class="control" type="date" />
                    </FieldRow>
                </div>
            </SectionCard>
            <button type="submit" hidden></button>
        </form>
    </AppLayout>
</template>
