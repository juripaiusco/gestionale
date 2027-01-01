<script setup>
// Tutti i contenitori aperti, dal più urgente. Chiuso: il dato è già nell'orizzonte. Su telefono, dove
// l'orizzonte non ha le righe, parte aperto. Da #progetti (lettura «A rischio») si apre sui casi critici.
import { computed, nextTick, onMounted, ref, shallowRef } from 'vue';
import { Link } from '@inertiajs/vue3';
import BarraOre from '@/Components/Dashboard/BarraOre.vue';
import { daIso, euro, giornoBreve, ore, plurale, quando } from '@/lib/formato';
import { aConsumo, aRischio, inPerdita, lavoro, nome, testoMargine } from '@/lib/progetti';

const props = defineProps({ progetti: { type: Array, required: true } });

// colore solo a ciò che chiede attenzione; «neutro» e «ok» restano neutri
const TINTE = { urgente: 'danger', attenzione: 'warning' };
const stato = (chiave) => (p) => p.stato.chiave === chiave;
const FILTRI = [
    { label: 'Tutti', vale: () => true },
    { label: 'A rischio', vale: aRischio },
    { label: 'In scadenza', vale: stato('soon') },
    { label: 'Da rinnovare', vale: (p) => ['Esaurito', 'Da rinnovare'].includes(p.stato.etichetta) },
    { label: 'In linea', vale: (p) => stato('ok')(p) && p.stato.livello === 'ok' },
    { label: 'A consumo', vale: aConsumo },
    { label: 'Senza data', vale: stato('none') },
];

const sezione = ref(null);
const aperto = ref(false);
const filtro = shallowRef(FILTRI[0]); // si confronta per identità: un ref profondo ne darebbe una copia reattiva
const righe = computed(() => props.progetti.filter(filtro.value.vale));
const critici = computed(() => props.progetti.filter(aRischio).length);
const totale = computed(() => props.progetti.reduce((t, p) => t + (p.importo ?? 0), 0));

onMounted(async () => {
    aperto.value = window.matchMedia('(max-width: 760px)').matches;
    if (window.location.hash === '#progetti') {
        aperto.value = true;
        filtro.value = critici.value ? FILTRI[1] : FILTRI[0];
        await nextTick();
        sezione.value?.scrollIntoView({ block: 'start' });
    }
});
</script>

<template>
    <section id="progetti" ref="sezione" class="ui-card ui-card-surface dash-elenco">
        <details class="ui-accordion-item" :open="aperto" @toggle="aperto = $event.target.open">
            <summary class="ui-accordion-head">
                <h2>Progetti per priorità</h2>
                <span>{{ plurale(progetti.length, 'aperto', 'aperti') }}{{ critici ? `, ${critici} a rischio` : '' }}</span>
                <b>{{ euro(totale) }}</b>
            </summary>
            <div>
                <div class="dash-filtri" role="group" aria-label="Filtra per stato">
                    <UiButton v-for="f in FILTRI" :key="f.label" variant="ghost" size="sm" :active="f === filtro" :aria-pressed="f === filtro" @click="filtro = f">
                        {{ f.label }} <span>{{ progetti.filter(f.vale).length }}</span>
                    </UiButton>
                </div>
                <table v-if="righe.length" class="dash-tab">
                    <thead><tr><th>Cliente</th><th>Consegna</th><th>Ore usate</th><th class="is-destra">Importo</th><th>Stato</th></tr></thead>
                    <tbody>
                        <tr v-for="p in righe" :key="p.id">
                            <td><Link :href="p.href">{{ nome(p) }}</Link><small>{{ lavoro(p) }}</small></td>
                            <td>
                                {{ p.deadlineIso ? giornoBreve(daIso(p.deadlineIso)) : '–' }}
                                <small :class="{ 'is-rosso': p.stato.giorni < 0 }">{{ p.deadlineIso ? quando(p.stato.giorni) : aConsumo(p) ? 'a consumo' : 'data da inserire' }}</small>
                            </td>
                            <td>
                                {{ ore(p.oreUsate) }} <span v-if="p.oreVendute" class="dash-quieto">di {{ ore(p.oreVendute) }}</span>
                                <template v-if="p.oreVendute">
                                    <BarraOre :progetto="p" />
                                    <small :class="{ 'is-rosso': inPerdita(p) }">{{ testoMargine(p) }}</small>
                                </template>
                            </td>
                            <td class="is-destra"><b>{{ p.importo === null ? '–' : euro(p.importo) }}</b></td>
                            <td><UiBadge :variant="TINTE[p.stato.livello]">{{ p.stato.etichetta }}</UiBadge></td>
                        </tr>
                    </tbody>
                </table>
                <p v-else class="dash-quieto">Nessun progetto in questo stato.</p>
            </div>
        </details>
    </section>
</template>
