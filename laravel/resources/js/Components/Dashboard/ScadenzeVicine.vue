<script setup>
// Rinnovi dei clienti come foglietti di calendario.
import { Link } from '@inertiajs/vue3';
import { daIso, quando } from '@/lib/formato';

defineProps({
    // { righe, totale }
    scadenze: { type: Object, required: true },
});

const mese = (s) => daIso(s.dataIso).toLocaleDateString('it-IT', { month: 'short' });
</script>

<template>
    <section class="ui-card ui-card-surface" aria-labelledby="h-scadenze">
        <div class="dash-testa"><h2 id="h-scadenze">Scadenze</h2><span>{{ scadenze.totale }}</span></div>
        <ul class="dash-giorni">
            <li v-for="s in scadenze.righe" :key="s.id">
                <time class="ui-sunken" :datetime="s.dataIso"><b>{{ daIso(s.dataIso).getDate() }}</b>{{ mese(s) }}</time>
                <p><Link :href="s.href">{{ s.descrizione }}</Link><small>{{ s.cliente }}</small></p>
                <span :class="{ 'is-rosso': s.giorni < 0 }">{{ quando(s.giorni) }}</span>
            </li>
        </ul>
        <p v-if="scadenze.totale > scadenze.righe.length" class="dash-altro"><Link :href="route('scadenze')">Tutte le scadenze</Link></p>
    </section>
</template>
