<script setup>
import { computed } from 'vue';
import { Head, useForm, usePage } from '@inertiajs/vue3';
import AppLayout from '@/Layouts/AppLayout.vue';
import SectionCard from '@/Components/Layout/SectionCard.vue';
import FieldRow from '@/Components/UI/FieldRow.vue';
import ResourceForm from '@/Components/ResourceForm.vue';

const props = defineProps({
    contenitore: { type: Object, default: null },
    clienti: { type: Array, required: true },
    padri: { type: Array, required: true },
    tipi: { type: Object, required: true },
    stati: { type: Object, required: true },
});

const userName = computed(() => usePage().props.auth?.user?.name ?? '');
const editing = computed(() => Boolean(props.contenitore));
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
});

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
    if (editing.value) form.put(route('contenitori.update', props.contenitore.id));
    else form.post(route('contenitori.store'));
}
</script>

<template>
    <Head :title="editing ? 'Modifica contenitore' : 'Nuovo contenitore'" />
    <AppLayout current="contenitori" :user="userName">
        <template #page-header>
            <ResourceForm section="Contenitori" route-name="contenitori" :editing="editing" :saving="form.processing" @save="save" />
        </template>

        <form class="acc-content" style="max-width: 40rem" @submit.prevent="save">
            <SectionCard title="Contenitore" subtitle="Pacchetto ore, progetto, abbonamento o intervento a cui si registrano le ore.">
                <div class="acc-field-row">
                    <FieldRow id="ct-cliente" label="Cliente *" :error="form.errors.cliente_id">
                        <select id="ct-cliente" v-model="form.cliente_id" class="control">
                            <option value="">— scegli —</option>
                            <option v-for="cl in clienti" :key="cl.id" :value="cl.id">{{ cl.nome }}</option>
                        </select>
                    </FieldRow>
                    <FieldRow id="ct-tipo" label="Tipo *" :error="form.errors.tipo">
                        <select id="ct-tipo" v-model="form.tipo" class="control">
                            <option v-for="(label, id) in tipi" :key="id" :value="id">{{ label }} ({{ id }})</option>
                        </select>
                    </FieldRow>
                </div>
                <FieldRow id="ct-codice" label="Codice *" :help="suggerito && !form.codice ? `Se vuoto: ${suggerito}` : 'Es. PKG-2026-CLIENTE-01'" :error="form.errors.codice">
                    <input id="ct-codice" v-model="form.codice" class="control" type="text" autocomplete="off" :placeholder="suggerito" style="text-transform: uppercase" />
                </FieldRow>
                <FieldRow id="ct-descr" label="Descrizione" :error="form.errors.descrizione">
                    <input id="ct-descr" v-model="form.descrizione" class="control" type="text" />
                </FieldRow>
                <div class="acc-field-row">
                    <FieldRow id="ct-stato" label="Stato *" :error="form.errors.stato">
                        <select id="ct-stato" v-model="form.stato" class="control">
                            <option v-for="(label, id) in stati" :key="id" :value="id">{{ label }}</option>
                        </select>
                    </FieldRow>
                    <FieldRow id="ct-ore" label="Ore vendute" :error="form.errors.ore_vendute">
                        <input id="ct-ore" v-model="form.ore_vendute" class="control" type="number" min="0" step="0.25" />
                    </FieldRow>
                </div>
                <div class="acc-field-row">
                    <FieldRow id="ct-importo" label="Importo (€)" :error="form.errors.importo">
                        <input id="ct-importo" v-model="form.importo" class="control" type="number" min="0" step="0.01" />
                    </FieldRow>
                    <FieldRow id="ct-priorita" label="Priorità" help="1 = più urgente (come nel registro)." :error="form.errors.priorita">
                        <input id="ct-priorita" v-model="form.priorita" class="control" type="number" min="1" max="9" step="1" />
                    </FieldRow>
                </div>
                <div class="acc-field-row">
                    <FieldRow id="ct-inizio" label="Data inizio" :error="form.errors.data_inizio">
                        <input id="ct-inizio" v-model="form.data_inizio" class="control" type="date" />
                    </FieldRow>
                    <FieldRow id="ct-fine" label="Deadline / data fine" :error="form.errors.data_fine">
                        <input id="ct-fine" v-model="form.data_fine" class="control" type="date" />
                    </FieldRow>
                </div>
                <FieldRow id="ct-padre" label="Contenitore padre" help="Per gli interventi legati a un altro contenitore." :error="form.errors.parent_id" style="margin-bottom: 0">
                    <select id="ct-padre" v-model="form.parent_id" class="control">
                        <option value="">— nessuno —</option>
                        <option v-for="p in padri" :key="p.id" :value="p.id">{{ p.codice }}</option>
                    </select>
                </FieldRow>
            </SectionCard>
            <button type="submit" hidden></button>
        </form>
    </AppLayout>
</template>
