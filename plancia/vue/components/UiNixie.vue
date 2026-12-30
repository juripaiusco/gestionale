<script setup>
import { computed } from 'vue';
import { FILI, NUM } from './strumenti.js';

// Valvole Nixie per i totali interi e non negativi (ore del mese, numero di fatture).
const props = defineProps({
    value: { type: Number, default: 0 },
    digits: { type: Number, default: 4 }, // tubi minimi: gli zeri iniziali restano spenti
    label: { type: String, default: 'Totale' }, // nome letto dagli screen reader
});

const totale = computed(() => Math.max(0, Math.round(props.value)));
const tubi = computed(() => String(totale.value).padStart(Math.max(1, props.digits), ' ').split(''));
</script>

<template>
    <div class="ui-nixie" role="img" :aria-label="`${label}: ${NUM.format(totale)}`">
        <!-- chiave dalle unità: se si aggiunge un tubo, gli altri restano gli stessi e la cifra cambia sul posto -->
        <span v-for="(cifra, i) in tubi" :key="tubi.length - i" class="ui-nixie-tube" :style="{ '--i': tubi.length - 1 - i }">
            <svg viewBox="-2 0 44 64" aria-hidden="true" focusable="false">
                <path v-for="(d, n) in FILI" :key="n" :d="d" :class="{ 'is-on': cifra === String(n) }" />
            </svg>
        </span>
    </div>
</template>
