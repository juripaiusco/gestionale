<script setup>
import { computed, ref, watch } from 'vue';
import { Head, router, useForm, usePage } from '@inertiajs/vue3';
import AppLayout from '@/Layouts/AppLayout.vue';
import SectionCard from '@/Components/Layout/SectionCard.vue';
import FieldRow from '@/Components/UI/FieldRow.vue';
import ResourceForm from '@/Components/ResourceForm.vue';
import ToggleSwitch from '@/Components/UI/ToggleSwitch.vue';
import Icon from '@/Components/Icon.vue';
import ConfirmModal from '@/Components/ConfirmModal.vue';

const props = defineProps({
    scadenza: { type: Object, default: null },
    clienti: { type: Array, required: true },
    contenitori: { type: Array, required: true },
    servizi: { type: Array, required: true },
    rinnovi: { type: Object, required: true },
});

const userName = computed(() => usePage().props.auth?.user?.name ?? '');
const editing = computed(() => Boolean(props.scadenza));
const s = props.scadenza;
const euro = (n) => Number(n ?? 0).toLocaleString('it-IT', { style: 'currency', currency: 'EUR' });

const form = useForm({
    cliente_id: s?.cliente_id ?? '',
    contenitore_id: s?.contenitore_id ?? '',
    nome: s?.nome ?? '',
    scadenza: s?.scadenza ?? '',
    rinnovo: s?.rinnovo ?? 'annuale',
    autorinnovo: s?.autorinnovo ?? false,
    avvisi_email: s?.avvisi_email ?? true,
    attivo: s?.attivo ?? true,
    note: s?.note ?? '',
    righe: s?.righe?.map((r) => ({ ...r })) ?? [],
});

const contenitoriCliente = computed(() => props.contenitori.filter((c) => c.cliente_id === Number(form.cliente_id)));

// Cambiando cliente, il contenitore scelto prima non è più valido.
watch(
    () => form.cliente_id,
    () => {
        if (!contenitoriCliente.value.some((c) => c.id === Number(form.contenitore_id))) form.contenitore_id = '';
    },
);

const totale = computed(() => form.righe.reduce((t, r) => t + Math.round((Number(r.prezzo) || 0) * 100), 0) / 100);

function aggiungiRiga() {
    form.righe.push({ id: null, servizio_id: '', riferimento: '', prezzo: 0 });
}

function togliRiga(i) {
    form.righe.splice(i, 1);
}

// Scelto il servizio, propone il prezzo di listino se la riga non ne ha uno.
function servizioScelto(riga) {
    const servizio = props.servizi.find((x) => x.id === Number(riga.servizio_id));
    if (servizio && !Number(riga.prezzo)) riga.prezzo = servizio.prezzo;
}

const confermaRinnovo = ref(false);
const rinnovando = ref(false);

function rinnova() {
    router.post(route('scadenze.rinnova', props.scadenza.id), {}, {
        onStart: () => (rinnovando.value = true),
        onFinish: () => {
            rinnovando.value = false;
            confermaRinnovo.value = false;
        },
    });
}

const preparandoLink = ref(false);
const copiato = ref(false);

function preparaLink() {
    router.post(route('scadenze.link-pagamento', props.scadenza.id), {}, {
        preserveScroll: true,
        onStart: () => (preparandoLink.value = true),
        onFinish: () => (preparandoLink.value = false),
    });
}

async function copiaLink() {
    await navigator.clipboard.writeText(props.scadenza.pagamento.link);
    copiato.value = true;
    setTimeout(() => (copiato.value = false), 2000);
}

function save() {
    form.transform((d) => ({ ...d, contenitore_id: d.contenitore_id || null }));
    if (editing.value) form.put(route('scadenze.update', props.scadenza.id));
    else form.post(route('scadenze.store'));
}

if (!editing.value) aggiungiRiga();
</script>

<template>
    <Head :title="editing ? 'Modifica scadenza' : 'Nuova scadenza'" />
    <AppLayout current="scadenze" :user="userName">
        <template #page-header>
            <ResourceForm section="Scadenze" route-name="scadenze" :editing="editing" :saving="form.processing" @save="save">
                <template v-if="editing && scadenza.attivo" #extra>
                    <button type="button" class="btn btn-light btn-sm" :disabled="rinnovando" @click="confermaRinnovo = true">Rinnova al {{ scadenza.prossimaScadenza }}</button>
                </template>
            </ResourceForm>
        </template>

        <form class="acc-content" style="max-width: 48rem" @submit.prevent="save">
            <SectionCard title="Scadenza" subtitle="Servizi di un cliente che si rinnovano insieme (ex ServiceM).">
                <p v-if="form.errors.rinnovo && !form.errors.scadenza" class="acc-row-error" role="alert">{{ form.errors.rinnovo }}</p>
                <FieldRow id="sc-nome" label="Nome *" :error="form.errors.nome">
                    <input id="sc-nome" v-model="form.nome" class="control" type="text" placeholder="es. Sito rossi.it" />
                </FieldRow>
                <div class="acc-field-row">
                    <FieldRow id="sc-cliente" label="Cliente *" :error="form.errors.cliente_id">
                        <select id="sc-cliente" v-model="form.cliente_id" class="control">
                            <option value="">— scegli —</option>
                            <option v-for="cl in clienti" :key="cl.id" :value="cl.id">{{ cl.nome }}</option>
                        </select>
                    </FieldRow>
                    <FieldRow id="sc-cont" label="Contenitore" help="Es. l'abbonamento (ABB) a cui appartiene." :error="form.errors.contenitore_id">
                        <select id="sc-cont" v-model="form.contenitore_id" class="control">
                            <option value="">— nessuno —</option>
                            <option v-for="c in contenitoriCliente" :key="c.id" :value="c.id">{{ c.codice }}</option>
                        </select>
                    </FieldRow>
                </div>
                <div class="acc-field-row">
                    <FieldRow id="sc-data" label="Scadenza *" :error="form.errors.scadenza">
                        <input id="sc-data" v-model="form.scadenza" class="control" type="date" />
                    </FieldRow>
                    <FieldRow id="sc-rinnovo" label="Rinnovo *" :error="form.errors.rinnovo">
                        <select id="sc-rinnovo" v-model="form.rinnovo" class="control">
                            <option v-for="(label, id) in rinnovi" :key="id" :value="id">{{ label }}</option>
                        </select>
                    </FieldRow>
                </div>
                <div class="acc-field-row">
                    <FieldRow id="sc-auto" label="Autorinnovo" help="Alla scadenza crea la fattura e rinnova da solo." :error="form.errors.autorinnovo">
                        <ToggleSwitch id="sc-auto" v-model="form.autorinnovo" />
                    </FieldRow>
                    <FieldRow id="sc-avvisi" label="Avvisi email" help="Promemoria al cliente prima della scadenza." :error="form.errors.avvisi_email">
                        <ToggleSwitch id="sc-avvisi" v-model="form.avvisi_email" />
                    </FieldRow>
                    <FieldRow id="sc-attivo" label="Attiva" :error="form.errors.attivo">
                        <ToggleSwitch id="sc-attivo" v-model="form.attivo" />
                    </FieldRow>
                </div>
                <FieldRow id="sc-note" label="Note" :error="form.errors.note" style="margin-bottom: 0">
                    <textarea id="sc-note" v-model="form.note" class="control" rows="2"></textarea>
                </FieldRow>
            </SectionCard>

            <SectionCard v-if="editing && scadenza.attivo" title="Pagamento" subtitle="Link per il cliente: vede le righe e sceglie come pagare il rinnovo in corso.">
                <template v-if="scadenza.pagamento?.metodo">
                    <p>Il cliente ha scelto <b>{{ scadenza.pagamento.metodo }}</b> il {{ scadenza.pagamento.sceltoIl }}.</p>
                </template>
                <template v-else-if="scadenza.pagamento?.link">
                    <div style="display: flex; gap: .5rem">
                        <input class="control" type="text" readonly :value="scadenza.pagamento.link" aria-label="Link di pagamento" @focus="$event.target.select()" />
                        <button type="button" class="btn btn-light btn-sm" @click="copiaLink">{{ copiato ? 'Copiato' : 'Copia' }}</button>
                    </div>
                </template>
                <template v-else>
                    <p v-if="scadenza.pagamento?.scaduto" class="muted">Il link di questo periodo è scaduto.</p>
                    <button type="button" class="btn btn-light btn-sm" :disabled="preparandoLink" @click="preparaLink">Prepara link di pagamento</button>
                </template>
            </SectionCard>

            <SectionCard title="Servizi" :subtitle="`Totale per rinnovo: ${euro(totale)}`">
                <p v-if="form.errors.righe" class="acc-row-error" role="alert">{{ form.errors.righe }}</p>
                <div v-for="(riga, i) in form.righe" :key="i" class="acc-field-row">
                    <FieldRow :id="`sc-r${i}-serv`" label="Servizio *" :error="form.errors[`righe.${i}.servizio_id`] ?? form.errors[`righe.${i}.id`]">
                        <select :id="`sc-r${i}-serv`" v-model="riga.servizio_id" class="control" @change="servizioScelto(riga)">
                            <option value="">— scegli —</option>
                            <option v-for="sv in servizi" :key="sv.id" :value="sv.id">{{ sv.nome }}</option>
                        </select>
                    </FieldRow>
                    <FieldRow :id="`sc-r${i}-rif`" label="Riferimento" :error="form.errors[`righe.${i}.riferimento`]">
                        <input :id="`sc-r${i}-rif`" v-model="riga.riferimento" class="control" type="text" placeholder="es. rossi.it" />
                    </FieldRow>
                    <FieldRow :id="`sc-r${i}-prezzo`" label="Prezzo (€) *" :error="form.errors[`righe.${i}.prezzo`]">
                        <div style="display: flex; gap: .5rem">
                            <input :id="`sc-r${i}-prezzo`" v-model="riga.prezzo" class="control" type="number" min="0" step="0.01" />
                            <button type="button" class="btn btn-light btn-sm" :aria-label="`Togli riga ${i + 1}`" @click="togliRiga(i)"><Icon name="trash" :size="15" /></button>
                        </div>
                    </FieldRow>
                </div>
                <button type="button" class="btn btn-light btn-sm" @click="aggiungiRiga"><Icon name="plus" :size="15" /> Aggiungi servizio</button>
            </SectionCard>
            <button type="submit" hidden></button>
        </form>

        <ConfirmModal v-if="confermaRinnovo" title="Rinnova scadenza" confirm-label="Rinnova" pending-label="Rinnovo…"
            :loading="rinnovando" @cancel="confermaRinnovo = false" @confirm="rinnova">
            La scadenza <b>{{ scadenza.nome }}</b> passa al <b>{{ scadenza.prossimaScadenza }}</b>. Le modifiche non salvate nel form vanno perse.
        </ConfirmModal>
    </AppLayout>
</template>
