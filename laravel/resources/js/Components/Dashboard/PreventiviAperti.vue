<script setup>
// Una sola barra divisa in due: ciò che è da fare e ciò che aspetta il cliente.
import { computed } from 'vue';
import { Link } from '@inertiajs/vue3';
import { euro, plurale } from '@/lib/formato';

const props = defineProps({
    // { righe, totale, totaleImporto }
    daFare: { type: Object, required: true },
    daConfermare: { type: Object, required: true },
});

const LIMITE = 6;
const gruppi = computed(() => [
    { label: 'Da fare', stato: 'da fare', tinta: 'var(--ui-roccia-scura)', ...props.daFare },
    { label: 'Da confermare', stato: 'da confermare', tinta: 'var(--ui-roccia)', ...props.daConfermare },
].filter((g) => g.totale));
const righe = computed(() => gruppi.value.flatMap((g) => g.righe.map((p) => ({ ...p, stato: g.stato, giorni: p.giorni ?? p.giorniAttesa }))));
</script>

<template>
    <section class="ui-card ui-card-surface" aria-labelledby="h-preventivi">
        <div class="dash-testa"><h2 id="h-preventivi">Preventivi</h2><span>{{ euro(daFare.totaleImporto + daConfermare.totaleImporto) }}</span></div>
        <div class="dash-quote">
            <div v-for="g in gruppi" :key="g.label" :style="{ flex: `${Math.max(g.totaleImporto, 1)} 1 0` }">
                <i :style="{ background: g.tinta }" /><small>{{ g.label }}</small><b>{{ euro(g.totaleImporto) }}</b>
            </div>
        </div>
        <ul class="dash-lista">
            <li v-for="p in righe.slice(0, LIMITE)" :key="p.id">
                <Link :href="p.href">{{ p.cliente ?? p.numero }}</Link><span>{{ p.importo === null ? 'da stimare' : euro(p.importo) }}</span>
                <small>{{ p.oggetto || p.numero }}</small><small>{{ p.stato }}{{ p.giorni ? ` da ${plurale(p.giorni, 'giorno', 'giorni')}` : '' }}</small>
            </li>
        </ul>
        <p v-if="righe.length > LIMITE" class="dash-altro"><Link :href="route('preventivi')">Tutti i preventivi</Link></p>
    </section>
</template>
