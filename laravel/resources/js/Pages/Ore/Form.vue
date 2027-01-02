<script setup>
import { computed } from 'vue';
import { Head, useForm } from '@inertiajs/vue3';
import SectionCard from '@/Components/Layout/SectionCard.vue';
import ResourceForm from '@/Components/ResourceForm.vue';
import { daIso } from '@/lib/formato';

const props = defineProps({
    registrazione: { type: Object, default: null },
    contenitori: { type: Array, required: true },
    clienti: { type: Array, required: true },
});

const editing = computed(() => Boolean(props.registrazione));
const pageTitle = computed(() => (editing.value ? 'Modifica ore' : 'Registra ore'));
const r = props.registrazione;

// `giorno` e non `data`: in useForm `data` è già il metodo form.data(). Al server arriva come `data`.
const form = useForm({
    contenitore_id: r?.contenitore_id ?? '',
    cliente_id: r?.cliente_id ?? '',
    giorno: r?.data ?? new Date().toISOString().slice(0, 10),
    ore: r?.ore ?? '',
    descrizione: r?.descrizione ?? '',
});

const nomeRecord = computed(() => {
    if (!r) {
        return null;
    }
    const codice = props.contenitori.find((c) => c.id === r.contenitore_id)?.codice;
    const giorno = daIso(r.data)?.toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric' });
    return codice && giorno ? `${codice} del ${giorno}` : null;
});
const clientiOptions = computed(() => [{ value: '', label: '— quello del contenitore —' }, ...props.clienti.map((c) => ({ value: c.id, label: c.nome }))]);
const contenitoriOptions = computed(() => props.contenitori.map((c) => ({ value: c.id, label: c.codice })));

function save() {
    form.transform(({ giorno, ...d }) => ({ ...d, data: giorno }));
    if (editing.value) {
        form.put(route('ore.update', props.registrazione.id));
    } else {
        form.post(route('ore.store'));
    }
}
</script>

<template>
    <div class="page-view">
        <Head :title="pageTitle" />
        <ResourceForm
            section="Ore"
            route-name="ore"
            :title="pageTitle"
            :record="nomeRecord"
            :saving="form.processing"
            @save="save"
        >
            <SectionCard title="Registrazione ore" subtitle="Ore lavorate su un contenitore aperto.">
                <div class="ui-form-grid">
                    <UiField id="or-cont" label="Contenitore" required wide :error="form.errors.contenitore_id">
                        <UiSelect v-model="form.contenitore_id" :options="contenitoriOptions" placeholder="— scegli —" />
                    </UiField>
                    <UiField id="or-cliente" label="Cliente" wide help="Solo se le ore sono per un altro cliente, per esempio un'offerta registrata su un contenitore interno." :error="form.errors.cliente_id">
                        <UiSelect v-model="form.cliente_id" :options="clientiOptions" />
                    </UiField>
                    <UiField id="or-data" label="Data" required :error="form.errors.data">
                        <UiDatepicker v-model="form.giorno" />
                    </UiField>
                    <UiField id="or-ore" label="Ore" required :error="form.errors.ore">
                        <UiInput v-model="form.ore" type="number" min="0.25" max="24" step="0.25">
                            <template #suffix>h</template>
                        </UiInput>
                    </UiField>
                    <UiField id="or-descr" label="Descrizione" wide :error="form.errors.descrizione">
                        <UiInput v-model="form.descrizione" type="text" />
                    </UiField>
                </div>
            </SectionCard>
        </ResourceForm>
    </div>
</template>
