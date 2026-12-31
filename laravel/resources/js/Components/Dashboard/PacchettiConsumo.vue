<script setup>
// Pacchetti ore senza data di consegna: contano solo le ore, quindi stanno fuori dall'orizzonte.
import { computed } from 'vue';
import { Link } from '@inertiajs/vue3';
import BarraOre from '@/Components/Dashboard/BarraOre.vue';
import { ore } from '@/lib/formato';
import { inPerdita, lavoro, nome, PAREGGIO, quota, testoMargine } from '@/lib/progetti';

const props = defineProps({ pacchetti: { type: Array, required: true } });

const residue = computed(() => props.pacchetti.reduce((t, p) => t + Math.max(p.oreResidue ?? 0, 0), 0));
const rinnovo = (p) => (quota(p) >= PAREGGIO ? 'Da rinnovare' : `Rinnovo tra ${ore(PAREGGIO * p.oreVendute - p.oreUsate)}`);
</script>

<template>
    <section class="ui-card ui-card-surface" aria-labelledby="h-pacchetti">
        <div class="dash-testa"><h2 id="h-pacchetti">Pacchetti a consumo</h2><span>{{ ore(residue) }} residue</span></div>
        <ul class="dash-pacchetti">
            <li v-for="p in pacchetti" :key="p.id">
                <p><Link :href="p.href">{{ nome(p) }}</Link><small>{{ lavoro(p) }}</small></p>
                <div v-if="p.oreVendute">
                    <p><b>{{ ore(p.oreUsate) }}</b> di {{ ore(p.oreVendute) }}</p>
                    <BarraOre :progetto="p" tacca />
                    <small :class="{ 'is-rosso': inPerdita(p) }">{{ rinnovo(p) }}, {{ testoMargine(p).toLowerCase() }}</small>
                </div>
                <div v-else><p><b>{{ ore(p.oreUsate) }}</b> usate</p><small>Ore vendute da inserire</small></div>
            </li>
        </ul>
    </section>
</template>
