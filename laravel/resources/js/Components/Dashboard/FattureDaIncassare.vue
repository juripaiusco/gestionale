<script setup>
// Ogni fattura è un'attesa che si allunga: la barra cresce con i giorni di ritardo.
import { computed } from 'vue';
import { Link } from '@inertiajs/vue3';
import Fascia from '@/Components/Dashboard/Fascia.vue';
import { euro, intero, plurale, quando } from '@/lib/formato';

const props = defineProps({
    // { righe, totale, totaleImporto, scadute }: le righe sono le prime, il totale è su tutte.
    fatture: { type: Object, required: true },
});

const massimo = computed(() => Math.max(30, ...props.fatture.righe.map((f) => f.ritardo)));
const nota = computed(() => {
    const { totale, scadute } = props.fatture;
    const coda = !scadute ? 'nessuna in ritardo' : scadute < totale ? `${scadute} in ritardo` : totale === 1 ? 'in ritardo' : 'tutte in ritardo';
    return `${plurale(totale, 'fattura', 'fatture')}, ${coda}`;
});

function attesa(f) {
    if (f.bozza) {
        return 'Da emettere';
    }
    return f.ritardo ? `${plurale(f.ritardo, 'giorno', 'giorni')} di ritardo` : `Scade ${quando(f.giorni)}`;
}

// Apre una bozza nel programma di posta: la rilegge e la invia chi usa il gestionale.
function sollecito(f) {
    const importo = f.importo.toLocaleString('it-IT', { style: 'currency', currency: 'EUR' });
    const oggetto = encodeURIComponent(`Sollecito pagamento fattura ${f.numero}`);
    const testo = encodeURIComponent(`Buongiorno,\nla fattura ${f.numero} di ${importo} risulta scaduta da ${plurale(f.ritardo, 'giorno', 'giorni')}. Potete verificare il pagamento?\n\nGrazie`);
    window.location.href = `mailto:${encodeURIComponent(f.email ?? '')}?subject=${oggetto}&body=${testo}`;
}
</script>

<template>
    <Fascia title="Fatture da incassare" :value="intero(fatture.totaleImporto)" :note="nota">
        <ul class="dash-fatture">
            <li v-for="f in fatture.righe" :key="f.id">
                <p><Link :href="f.href">{{ f.cliente }}</Link><small>Fattura {{ f.numero }}</small></p>
                <p class="dash-attesa">
                    <small>{{ attesa(f) }}</small>
                    <i v-if="f.ritardo"><i :style="{ width: `${(f.ritardo / massimo) * 100}%` }" /></i>
                </p>
                <b>{{ euro(f.importo) }}</b>
                <UiButton v-if="f.ritardo" variant="soft" size="sm" :aria-label="`Sollecita ${f.cliente}, fattura ${f.numero}`" @click="sollecito(f)">Sollecita</UiButton>
            </li>
        </ul>
        <p v-if="fatture.totale > fatture.righe.length" class="dash-altro"><Link :href="route('fatture')">Tutte le fatture</Link></p>
    </Fascia>
</template>
