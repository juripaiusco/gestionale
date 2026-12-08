<script setup>
import { computed, watch } from 'vue';
import { Head, useForm, usePage } from '@inertiajs/vue3';
import AppLayout from '@/Layouts/AppLayout.vue';
import SectionCard from '@/Components/Layout/SectionCard.vue';
import FieldRow from '@/Components/UI/FieldRow.vue';
import ResourceForm from '@/Components/ResourceForm.vue';
import ToggleSwitch from '@/Components/UI/ToggleSwitch.vue';

const props = defineProps({
    servizio: { type: Object, default: null },
    clienti: { type: Array, required: true },
    contenitori: { type: Array, required: true },
    tipi: { type: Object, required: true },
    rinnovi: { type: Object, required: true },
});

const userName = computed(() => usePage().props.auth?.user?.name ?? '');
const editing = computed(() => Boolean(props.servizio));
const s = props.servizio;

const form = useForm({
    cliente_id: s?.cliente_id ?? '',
    contenitore_id: s?.contenitore_id ?? '',
    nome: s?.nome ?? '',
    tipo: s?.tipo ?? 'hosting',
    fornitore: s?.fornitore ?? '',
    rinnovo: s?.rinnovo ?? 'annuale',
    scadenza: s?.scadenza ?? '',
    costo: s?.costo ?? 0,
    prezzo: s?.prezzo ?? 0,
    attivo: s?.attivo ?? true,
});

const contenitoriCliente = computed(() => props.contenitori.filter((c) => c.cliente_id === Number(form.cliente_id)));

// Cambiando cliente, il contenitore scelto prima non è più valido.
watch(
    () => form.cliente_id,
    () => {
        if (!contenitoriCliente.value.some((c) => c.id === Number(form.contenitore_id))) form.contenitore_id = '';
    },
);
const utile = computed(() => (Number(form.prezzo) || 0) - (Number(form.costo) || 0));

function save() {
    form.transform((d) => ({ ...d, cliente_id: d.cliente_id || null, contenitore_id: d.contenitore_id || null }));
    if (editing.value) form.put(route('servizi.update', props.servizio.id));
    else form.post(route('servizi.store'));
}
</script>

<template>
    <Head :title="editing ? 'Modifica servizio' : 'Nuovo servizio'" />
    <AppLayout current="servizi" :user="userName">
        <template #page-header>
            <ResourceForm section="Scadenze servizi" route-name="servizi" :editing="editing" :saving="form.processing" @save="save" />
        </template>

        <form class="acc-content" style="max-width: 40rem" @submit.prevent="save">
            <SectionCard title="Servizio" subtitle="Hosting, domini, manutenzioni e licenze da rinnovare (ex ServiceM).">
                <FieldRow id="sv-nome" label="Nome *" :error="form.errors.nome">
                    <input id="sv-nome" v-model="form.nome" class="control" type="text" placeholder="es. dominio cliente.it" />
                </FieldRow>
                <div class="acc-field-row">
                    <FieldRow id="sv-tipo" label="Tipo *" :error="form.errors.tipo">
                        <select id="sv-tipo" v-model="form.tipo" class="control">
                            <option v-for="(label, id) in tipi" :key="id" :value="id">{{ label }}</option>
                        </select>
                    </FieldRow>
                    <FieldRow id="sv-rinnovo" label="Rinnovo *" :error="form.errors.rinnovo">
                        <select id="sv-rinnovo" v-model="form.rinnovo" class="control">
                            <option v-for="(label, id) in rinnovi" :key="id" :value="id">{{ label }}</option>
                        </select>
                    </FieldRow>
                </div>
                <div class="acc-field-row">
                    <FieldRow id="sv-cliente" label="Cliente" help="Vuoto per un servizio interno." :error="form.errors.cliente_id">
                        <select id="sv-cliente" v-model="form.cliente_id" class="control">
                            <option value="">— interno —</option>
                            <option v-for="cl in clienti" :key="cl.id" :value="cl.id">{{ cl.nome }}</option>
                        </select>
                    </FieldRow>
                    <FieldRow id="sv-cont" label="Contenitore" :error="form.errors.contenitore_id">
                        <select id="sv-cont" v-model="form.contenitore_id" class="control">
                            <option value="">— nessuno —</option>
                            <option v-for="c in contenitoriCliente" :key="c.id" :value="c.id">{{ c.codice }}</option>
                        </select>
                    </FieldRow>
                </div>
                <div class="acc-field-row">
                    <FieldRow id="sv-forn" label="Fornitore" :error="form.errors.fornitore">
                        <input id="sv-forn" v-model="form.fornitore" class="control" type="text" />
                    </FieldRow>
                    <FieldRow id="sv-scad" label="Scadenza *" :error="form.errors.scadenza">
                        <input id="sv-scad" v-model="form.scadenza" class="control" type="date" />
                    </FieldRow>
                </div>
                <div class="acc-field-row">
                    <FieldRow id="sv-costo" label="Costo (€) *" :error="form.errors.costo">
                        <input id="sv-costo" v-model="form.costo" class="control" type="number" min="0" step="0.01" />
                    </FieldRow>
                    <FieldRow id="sv-prezzo" label="Prezzo al cliente (€) *" :help="`Utile: ${utile.toLocaleString('it-IT', { style: 'currency', currency: 'EUR' })}`" :error="form.errors.prezzo">
                        <input id="sv-prezzo" v-model="form.prezzo" class="control" type="number" min="0" step="0.01" />
                    </FieldRow>
                </div>
                <FieldRow id="sv-attivo" label="Attivo" :error="form.errors.attivo" style="margin-bottom: 0">
                    <ToggleSwitch id="sv-attivo" v-model="form.attivo" />
                </FieldRow>
            </SectionCard>
            <button type="submit" hidden></button>
        </form>
    </AppLayout>
</template>
