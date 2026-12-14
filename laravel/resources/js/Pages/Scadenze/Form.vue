<script setup>
import { computed, ref, watch } from 'vue';
import { Head, router, useForm } from '@inertiajs/vue3';
import SectionCard from '@/Components/Layout/SectionCard.vue';
import ResourceForm from '@/Components/ResourceForm.vue';
import Icon from '@/Components/Icon.vue';
import ConfirmModal from '@/Components/ConfirmModal.vue';

const props = defineProps({
    scadenza: { type: Object, default: null },
    clienti: { type: Array, required: true },
    contenitori: { type: Array, required: true },
    servizi: { type: Array, required: true },
    rinnovi: { type: Object, required: true },
});

const editing = computed(() => Boolean(props.scadenza));
const pageTitle = computed(() => (editing.value ? 'Modifica scadenza' : 'Nuova scadenza'));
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

const clientiOptions = computed(() => props.clienti.map((cl) => ({ value: cl.id, label: cl.nome })));
const contenitoriCliente = computed(() => props.contenitori.filter((c) => c.cliente_id === Number(form.cliente_id)));
const contenitoriOptions = computed(() => [
    { value: '', label: '— nessuno —' },
    ...contenitoriCliente.value.map((c) => ({ value: c.id, label: c.codice })),
]);
const rinnoviOptions = computed(() => Object.entries(props.rinnovi).map(([value, label]) => ({ value, label })));
const serviziOptions = computed(() => props.servizi.map((sv) => ({ value: sv.id, label: sv.nome })));

// Cambiando cliente, il contenitore scelto prima non è più valido.
watch(
    () => form.cliente_id,
    () => {
        if (!contenitoriCliente.value.some((c) => c.id === Number(form.contenitore_id))) {
            form.contenitore_id = '';
        }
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
function servizioScelto(riga, val) {
    riga.servizio_id = val;
    const servizio = props.servizi.find((x) => x.id === Number(val));
    if (servizio && !Number(riga.prezzo)) {
        riga.prezzo = servizio.prezzo;
    }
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
    if (editing.value) {
        form.put(route('scadenze.update', props.scadenza.id));
    } else {
        form.post(route('scadenze.store'));
    }
}

if (!editing.value) {
    aggiungiRiga();
}
</script>

<template>
    <div class="page-view">
        <Head :title="pageTitle" />
        <ResourceForm
            section="Scadenze"
            route-name="scadenze"
            :title="pageTitle"
            new-label="Nuova"
            :editing="editing"
            :saving="form.processing"
            @save="save"
        >
            <template v-if="editing && scadenza.attivo" #extra>
                <UiButton variant="soft" size="sm" :loading="rinnovando" @click="confermaRinnovo = true">
                    Rinnova al {{ scadenza.prossimaScadenza }}
                </UiButton>
            </template>
        </ResourceForm>

        <form class="pl-form pl-form-wide" @submit.prevent="save">
            <SectionCard title="Scadenza" subtitle="Servizi di un cliente che si rinnovano insieme (ex ServiceM).">
                <UiAlert v-if="form.errors.rinnovo && !form.errors.scadenza" variant="danger">
                    {{ form.errors.rinnovo }}
                </UiAlert>
                <div class="ui-form-grid">
                    <UiField id="sc-nome" label="Nome" required wide :error="form.errors.nome">
                        <UiInput v-model="form.nome" type="text" placeholder="es. Sito rossi.it" />
                    </UiField>
                    <UiField id="sc-cliente" label="Cliente" required :error="form.errors.cliente_id">
                        <UiSelect v-model="form.cliente_id" :options="clientiOptions" placeholder="— scegli —" />
                    </UiField>
                    <UiField id="sc-cont" label="Contenitore" help="Es. l'abbonamento (ABB) a cui appartiene." :error="form.errors.contenitore_id">
                        <UiSelect v-model="form.contenitore_id" :options="contenitoriOptions" />
                    </UiField>
                    <UiField id="sc-data" label="Scadenza" required :error="form.errors.scadenza">
                        <UiDatepicker v-model="form.scadenza" />
                    </UiField>
                    <UiField id="sc-rinnovo" label="Rinnovo" required :error="form.errors.rinnovo">
                        <UiSelect v-model="form.rinnovo" :options="rinnoviOptions" />
                    </UiField>
                </div>
                <div class="pl-form-grid-3">
                    <UiField id="sc-auto" label="Autorinnovo" help="Alla scadenza crea la fattura e rinnova da solo." :error="form.errors.autorinnovo">
                        <UiSwitch v-model="form.autorinnovo" aria-label="Autorinnovo" />
                    </UiField>
                    <UiField id="sc-avvisi" label="Avvisi email" help="Promemoria al cliente prima della scadenza." :error="form.errors.avvisi_email">
                        <UiSwitch v-model="form.avvisi_email" aria-label="Avvisi email" />
                    </UiField>
                    <UiField id="sc-attivo" label="Attiva" :error="form.errors.attivo">
                        <UiSwitch v-model="form.attivo" aria-label="Attiva" />
                    </UiField>
                </div>
                <UiField id="sc-note" label="Note" :error="form.errors.note">
                    <UiTextarea v-model="form.note" :rows="2" />
                </UiField>
            </SectionCard>

            <SectionCard v-if="editing && scadenza.attivo" title="Pagamento" subtitle="Link per il cliente: vede le righe e sceglie come pagare il rinnovo in corso.">
                <template v-if="scadenza.pagamento?.metodo">
                    <p class="ui-small">
                        Il cliente ha scelto <b>{{ scadenza.pagamento.metodo }}</b> il {{ scadenza.pagamento.sceltoIl }}.
                    </p>
                </template>
                <template v-else-if="scadenza.pagamento?.link">
                    <div class="pl-inline-copy">
                        <UiInput
                            type="text"
                            readonly
                            :model-value="scadenza.pagamento.link"
                            aria-label="Link di pagamento"
                            @focus="$event.target.select()"
                        />
                        <UiButton variant="soft" size="sm" @click="copiaLink">{{ copiato ? 'Copiato' : 'Copia' }}</UiButton>
                    </div>
                </template>
                <template v-else>
                    <p v-if="scadenza.pagamento?.scaduto" class="ui-small ui-muted">Il link di questo periodo è scaduto.</p>
                    <div>
                        <UiButton variant="soft" size="sm" :loading="preparandoLink" @click="preparaLink">
                            Prepara link di pagamento
                        </UiButton>
                    </div>
                </template>
            </SectionCard>

            <SectionCard title="Servizi" :subtitle="`Totale per rinnovo: ${euro(totale)}`">
                <UiAlert v-if="form.errors.righe" variant="danger">
                    {{ form.errors.righe }}
                </UiAlert>
                <div v-for="(riga, i) in form.righe" :key="i" class="pl-riga-row">
                    <UiField :id="`sc-r${i}-serv`" label="Servizio" required :error="form.errors[`righe.${i}.servizio_id`] ?? form.errors[`righe.${i}.id`]">
                        <UiSelect
                            :model-value="riga.servizio_id"
                            :options="serviziOptions"
                            placeholder="— scegli —"
                            @update:model-value="servizioScelto(riga, $event)"
                        />
                    </UiField>
                    <UiField :id="`sc-r${i}-rif`" label="Riferimento" :error="form.errors[`righe.${i}.riferimento`]">
                        <UiInput v-model="riga.riferimento" type="text" placeholder="es. rossi.it" />
                    </UiField>
                    <UiField :id="`sc-r${i}-prezzo`" label="Prezzo" required :error="form.errors[`righe.${i}.prezzo`]">
                        <UiInput v-model="riga.prezzo" type="number" min="0" step="0.01">
                            <template #suffix>€</template>
                        </UiInput>
                    </UiField>
                    <UiButton
                        variant="ghost"
                        icon
                        size="sm"
                        class="pl-action-danger pl-riga-del"
                        :aria-label="`Togli riga ${i + 1}`"
                        @click="togliRiga(i)"
                    >
                        <Icon name="trash" :size="15" />
                    </UiButton>
                </div>
                <div>
                    <UiButton variant="soft" size="sm" @click="aggiungiRiga">
                        <Icon name="plus" :size="15" />
                        Aggiungi servizio
                    </UiButton>
                </div>
            </SectionCard>
            <button type="submit" hidden></button>
        </form>

        <ConfirmModal
            v-if="confermaRinnovo"
            title="Rinnova scadenza"
            confirm-label="Rinnova"
            pending-label="Rinnovo…"
            :loading="rinnovando"
            @cancel="confermaRinnovo = false"
            @confirm="rinnova"
        >
            La scadenza <b>{{ scadenza.nome }}</b> passa al <b>{{ scadenza.prossimaScadenza }}</b>. Le modifiche non salvate nel form vanno perse.
        </ConfirmModal>
    </div>
</template>
