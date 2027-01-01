<script setup>
import { computed, ref } from 'vue';
import { Head, Link, router } from '@inertiajs/vue3';
import { useToast } from '@montagna/vue';
import ElencoProgetti from '@/Components/Dashboard/ElencoProgetti.vue';
import FattureDaIncassare from '@/Components/Dashboard/FattureDaIncassare.vue';
import PreventiviAperti from '@/Components/Dashboard/PreventiviAperti.vue';
import ProssimaConsegna from '@/Components/Dashboard/ProssimaConsegna.vue';
import ScadenzeVicine from '@/Components/Dashboard/ScadenzeVicine.vue';
import UsciteInArrivo from '@/Components/Dashboard/UsciteInArrivo.vue';
import Icon from '@/Components/Icon.vue';
import { daIso, euro, giornoBreve, intero, numeroOre, ore, plurale } from '@/lib/formato';
import { aConsumo, aRischio, inPerdita, lavoro, margine, nome, PAREGGIO, quota, testoMargine, testoRinnovo } from '@/lib/progetti';

const props = defineProps({
    oggi: { type: String, required: true },
    aggiornato: { type: String, required: true },
    progetti: { type: Object, required: true },
    fatture: { type: Object, required: true },
    scadenze: { type: Object, required: true },
    preventiviDaFare: { type: Object, required: true },
    preventiviDaConfermare: { type: Object, required: true },
    uscite: { type: Array, required: true },
});

const righe = computed(() => props.progetti.righe);
const importi = (l) => l.reduce((t, p) => t + (p.importo ?? 0), 0);

/* ---------- importi in alto ---------- */
const prossima = computed(() => righe.value.filter((p) => p.deadlineIso).sort((a, b) => a.deadlineIso.localeCompare(b.deadlineIso))[0] ?? null);
const daConsegnare = computed(() => righe.value.filter((p) => p.tipoCodice === 'PRJ' && p.importo !== null));
const fineMese = computed(() => {
    const oggi = daIso(props.oggi);
    return new Date(oggi.getFullYear(), oggi.getMonth() + 1, 0);
});
const delMese = computed(() => daConsegnare.value.filter((p) => p.deadlineIso && daIso(p.deadlineIso) <= fineMese.value));
const bloccati = computed(() => daConsegnare.value.filter(aRischio));

/* ---------- orizzonte ---------- */
const cime = computed(() => daConsegnare.value.filter((p) => p.deadlineIso).map((p) => ({ id: p.id, titolo: nome(p), sotto: lavoro(p), importo: p.importo, data: p.deadlineIso, href: p.href })));
const valli = computed(() => props.uscite.map((u) => ({ id: u.id, titolo: u.descrizione, importo: u.importo, data: u.data, tassa: u.tassa, href: u.href })));
const lavori = computed(() => righe.value.filter((p) => !aConsumo(p)).map((p) => ({
    id: p.id,
    titolo: nome(p),
    inizio: p.dataInizio,
    fine: p.deadlineIso,
    quota: quota(p),
    nota: testoMargine(p),
    perdita: inPerdita(p),
    lettura: `, ${lavoro(p)}. ${p.oreVendute ? `${ore(p.oreUsate)} di ${ore(p.oreVendute)}, ${testoMargine(p).toLowerCase()}` : testoMargine(p)}.`,
    href: p.href,
})));
const pacchetti = computed(() => righe.value.filter(aConsumo));
const consumo = computed(() => ({
    titolo: 'Pacchetti a consumo',
    nota: `${ore(pacchetti.value.reduce((t, p) => t + Math.max(p.oreResidue ?? 0, 0), 0))} residue`,
    righe: pacchetti.value.map((p) => ({
        id: p.id,
        titolo: nome(p),
        sotto: lavoro(p),
        quota: p.oreVendute ? quota(p) : null,
        testo: p.stato.chiave !== 'pkg' ? p.stato.etichetta : p.oreVendute ? `${numeroOre(p.oreUsate)} di ${ore(p.oreVendute)}` : `${ore(p.oreUsate)} usate`,
        allarme: p.stato.chiave === 'renew-x' || inPerdita(p),
        lettura: `, ${lavoro(p)}. ${p.oreVendute ? `${ore(p.oreUsate)} di ${ore(p.oreVendute)}` : `${ore(p.oreUsate)} usate`}. ${testoRinnovo(p)}${p.oreVendute ? `, ${testoMargine(p).toLowerCase()}` : ''}.`,
        href: p.href,
    })),
}));
const haOrizzonte = computed(() => lavori.value.length + pacchetti.value.length + props.uscite.length > 0);

/* ---------- riepilogo ---------- */
const riepilogo = computed(() => {
    const p = righe.value;
    const critici = p.filter(aRischio).length;
    const perdite = p.filter(inPerdita);
    const margini = (l) => l.reduce((t, x) => t + (margine(x) ?? 0), 0);
    return [
        { label: 'Contenitori aperti', value: p.length, note: `di cui ${plurale(p.filter((x) => x.tipoCodice === 'PRJ').length, 'progetto', 'progetti')}` },
        { label: 'A rischio o in ritardo', value: critici, note: critici ? `di cui ${p.filter((x) => x.stato.chiave === 'late').length} in ritardo` : 'tutto in linea', alert: critici > 0 },
        { label: 'Ore residue', value: numeroOre(p.reduce((t, x) => t + Math.max(x.oreResidue ?? 0, 0), 0)), unit: 'h', note: `su ${ore(p.reduce((t, x) => t + (x.oreVendute ?? 0), 0))} vendute` },
        { label: 'Margine', value: intero(margini(p)), unit: '€', note: perdite.length ? `${perdite.length} in perdita, ${euro(margini(perdite))}` : 'nessuno in perdita' },
    ];
});

const haPreventivi = computed(() => props.preventiviDaFare.totale + props.preventiviDaConfermare.totale > 0);

/* ---------- azioni ---------- */
const stampigliatura = computed(() => `Dati del ${giornoBreve(daIso(props.oggi))}, ${new Date(props.aggiornato).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })}`);
const { toast } = useToast();
const aggiorno = ref(false);

function aggiorna() {
    aggiorno.value = true;
    router.reload({
        onSuccess: () => toast('Dati aggiornati.', { variant: 'success', timeout: 2200 }),
        onFinish: () => {
            aggiorno.value = false;
        },
    });
}

function apri({ href, evento }) {
    evento.preventDefault();
    router.get(href);
}
</script>

<template>
    <div class="dash">
        <Head title="Dashboard" />
        <h1 class="ui-sr-only">Progetti aperti</h1>

        <section class="dash-prima" aria-label="Prossima consegna e importi">
            <ProssimaConsegna :progetto="prossima" />
            <UiAmount card compact label="Fatturato da sbloccare" :value="intero(importi(daConsegnare))" unit="€" :note="`chiudendo ${plurale(daConsegnare.length, 'progetto', 'progetti')}`" />
            <UiAmount card compact :label="`Entro fine ${fineMese.toLocaleDateString('it-IT', { month: 'long' })}`" :value="intero(importi(delMese))" unit="€" :note="plurale(delMese.length, 'consegna', 'consegne')" />
            <UiAmount
                card
                compact
                label="Progetti bloccati"
                :value="intero(importi(bloccati))"
                unit="€"
                :note="bloccati.length ? `${bloccati.length} su ${daConsegnare.length}, a rischio o in ritardo` : 'nessuno a rischio'"
                :alert="bloccati.length > 0"
            />
        </section>

        <UiOrizzonte v-if="haOrizzonte" :oggi="oggi" :cime="cime" :uscite="valli" :righe="lavori" :gruppo="consumo" :pareggio="PAREGGIO" @apri="apri">
            <template #dati>
                <span>{{ stampigliatura }}</span>
                <UiButton variant="ghost" icon size="sm" :loading="aggiorno" aria-label="Aggiorna i dati" @click="aggiorna"><Icon name="refresh" :size="16" /></UiButton>
            </template>
        </UiOrizzonte>

        <template v-if="righe.length">
            <section class="ui-card ui-card-surface dash-somma" aria-label="Riepilogo">
                <UiAmount v-for="r in riepilogo" :key="r.label" v-bind="r" />
            </section>
            <ElencoProgetti :progetti="righe" />
        </template>
        <section v-else class="ui-card ui-card-surface">
            <UiEmpty title="Nessun contenitore aperto" text="Progetti e pacchetti aperti compaiono qui, con consegne, ore e margine.">
                <UiButton :as="Link" :href="route('contenitori.create')" variant="soft" size="sm">Nuovo contenitore</UiButton>
            </UiEmpty>
        </section>

        <FattureDaIncassare v-if="fatture.totale" :fatture="fatture" />

        <div v-if="scadenze.totale || haPreventivi" class="dash-coppia">
            <ScadenzeVicine v-if="scadenze.totale" :scadenze="scadenze" />
            <PreventiviAperti v-if="haPreventivi" :da-fare="preventiviDaFare" :da-confermare="preventiviDaConfermare" />
        </div>

        <UsciteInArrivo v-if="uscite.length" :uscite="uscite" />
    </div>
</template>
