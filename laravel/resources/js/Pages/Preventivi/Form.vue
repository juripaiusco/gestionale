<script setup>
import { computed, watch } from 'vue';
import { Head, useForm, usePage } from '@inertiajs/vue3';
import AppLayout from '@/Layouts/AppLayout.vue';
import SectionCard from '@/Components/Layout/SectionCard.vue';
import FieldRow from '@/Components/UI/FieldRow.vue';
import ResourceForm from '@/Components/ResourceForm.vue';

const props = defineProps({
    preventivo: { type: Object, default: null },
    clienti: { type: Array, required: true },
    contenitori: { type: Array, required: true },
    stati: { type: Object, required: true },
});

const userName = computed(() => usePage().props.auth?.user?.name ?? '');
const editing = computed(() => Boolean(props.preventivo));
const p = props.preventivo;

const form = useForm({
    cliente_id: p?.cliente_id ?? '',
    contenitore_id: p?.contenitore_id ?? '',
    numero: p?.numero ?? '',
    data: p?.data ?? new Date().toISOString().slice(0, 10),
    oggetto: p?.oggetto ?? '',
    importo: p?.importo ?? '',
    stato: p?.stato ?? 'bozza',
});

// Solo i contenitori del cliente scelto.
const contenitoriCliente = computed(() => props.contenitori.filter((c) => c.cliente_id === Number(form.cliente_id)));

// Cambiando cliente, il contenitore scelto prima non è più valido.
watch(
    () => form.cliente_id,
    () => {
        if (!contenitoriCliente.value.some((c) => c.id === Number(form.contenitore_id))) form.contenitore_id = '';
    },
);

function save() {
    form.transform((d) => ({ ...d, contenitore_id: d.contenitore_id || null }));
    if (editing.value) form.put(route('preventivi.update', props.preventivo.id));
    else form.post(route('preventivi.store'));
}
</script>

<template>
    <Head :title="editing ? 'Modifica preventivo' : 'Nuovo preventivo'" />
    <AppLayout current="preventivi" :user="userName">
        <template #page-header>
            <ResourceForm section="Preventivi" route-name="preventivi" :editing="editing" :saving="form.processing" @save="save" />
        </template>

        <form class="acc-content" style="max-width: 40rem" @submit.prevent="save">
            <SectionCard title="Preventivo" subtitle="Offerta a un cliente: quando è accettata si collega al contenitore.">
                <div class="acc-field-row">
                    <FieldRow id="pv-numero" label="Numero *" :error="form.errors.numero">
                        <input id="pv-numero" v-model="form.numero" class="control" type="text" placeholder="P-2026-01" />
                    </FieldRow>
                    <FieldRow id="pv-data" label="Data *" :error="form.errors.data">
                        <input id="pv-data" v-model="form.data" class="control" type="date" />
                    </FieldRow>
                </div>
                <FieldRow id="pv-cliente" label="Cliente *" :error="form.errors.cliente_id">
                    <select id="pv-cliente" v-model="form.cliente_id" class="control">
                        <option value="">— scegli —</option>
                        <option v-for="cl in clienti" :key="cl.id" :value="cl.id">{{ cl.nome }}</option>
                    </select>
                </FieldRow>
                <FieldRow id="pv-oggetto" label="Oggetto *" :error="form.errors.oggetto">
                    <input id="pv-oggetto" v-model="form.oggetto" class="control" type="text" />
                </FieldRow>
                <div class="acc-field-row">
                    <FieldRow id="pv-importo" label="Importo (€) *" :error="form.errors.importo">
                        <input id="pv-importo" v-model="form.importo" class="control" type="number" min="0" step="0.01" />
                    </FieldRow>
                    <FieldRow id="pv-stato" label="Stato *" :error="form.errors.stato">
                        <select id="pv-stato" v-model="form.stato" class="control">
                            <option v-for="(label, id) in stati" :key="id" :value="id">{{ label }}</option>
                        </select>
                    </FieldRow>
                </div>
                <FieldRow id="pv-cont" label="Contenitore" help="Il pacchetto o progetto nato dal preventivo." :error="form.errors.contenitore_id" style="margin-bottom: 0">
                    <select id="pv-cont" v-model="form.contenitore_id" class="control">
                        <option value="">— nessuno —</option>
                        <option v-for="c in contenitoriCliente" :key="c.id" :value="c.id">{{ c.codice }}</option>
                    </select>
                </FieldRow>
            </SectionCard>
            <button type="submit" hidden></button>
        </form>
    </AppLayout>
</template>
