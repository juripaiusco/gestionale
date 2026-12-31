<script setup>
// Le tasse sono le stesse valli dell'orizzonte, appese alla loro linea; le altre spese sotto, in piccolo.
import { computed } from 'vue';
import { Link } from '@inertiajs/vue3';
import { profilo } from '@montagna/vue';
import Fascia from '@/Components/Dashboard/Fascia.vue';
import { daIso, euro, giornoBreve, intero, plurale, quando } from '@/lib/formato';

const props = defineProps({ uscite: { type: Array, required: true } });

const somma = (l) => l.reduce((t, u) => t + u.importo, 0);
const tasse = computed(() => props.uscite.filter((u) => u.tassa));
const altre = computed(() => props.uscite.filter((u) => !u.tassa));
const massimo = computed(() => Math.max(1, ...tasse.value.map((u) => u.importo)));
const capo = computed(() => (tasse.value.length ? tasse.value : altre.value));
const nota = computed(() => {
    const n = capo.value.length;
    const voci = tasse.value.length ? plurale(n, 'versamento', 'versamenti') : plurale(n, 'spesa', 'spese');
    return `${voci}, ${n === 1 ? '' : 'il primo '}il ${giornoBreve(daIso(capo.value[0].data))}`;
});
const quandoEsce = (u) => `${giornoBreve(daIso(u.data))}, ${quando(u.giorni)}`;
</script>

<template>
    <Fascia :title="tasse.length ? 'Tasse in arrivo' : 'Spese in arrivo'" :value="intero(somma(capo))" :note="nota">
        <ul v-if="tasse.length" class="dash-valli">
            <li v-for="(u, i) in tasse" :key="u.id">
                <svg viewBox="0 0 160 66" aria-hidden="true"><path :d="profilo(80, 0, Math.max((u.importo / massimo) * 62, 3), i, 1)" fill="var(--ui-roccia-scura)" /></svg>
                <b>{{ intero(u.importo) }}<i>€</i></b>
                <Link :href="u.href">{{ u.descrizione }}</Link>
                <small :class="{ 'is-rosso': u.giorni < 0 }">{{ quandoEsce(u) }}</small>
            </li>
        </ul>
        <div v-if="altre.length" class="dash-altre" :class="{ 'is-sola': !tasse.length }">
            <p v-if="tasse.length">Altre spese <b>{{ euro(somma(altre)) }}</b></p>
            <ul>
                <li v-for="u in altre" :key="u.id">
                    <Link :href="u.href">{{ u.descrizione }}</Link><b>{{ euro(u.importo) }}</b>
                    <small :class="{ 'is-rosso': u.giorni < 0 }">{{ quandoEsce(u) }}</small>
                </li>
            </ul>
        </div>
    </Fascia>
</template>
