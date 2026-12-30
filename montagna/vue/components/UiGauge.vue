<script setup>
import { computed } from 'vue';
import { NUM, contatore, quadrante } from './strumenti.js';

// Quadrante tondo con scala a 240° e zona rossa (es. ore usate su ore vendute).
// L'ago serve alla lettura rapida: il valore esatto è nel contatore a rulli.
const props = defineProps({
    value: { type: Number, default: 0 },
    max: { type: Number, default: 100 },
    redzone: { type: Number, default: 0.8 }, // frazione della scala da cui inizia il rosso; 1 = nessuna
    label: { type: String, default: 'Valore' }, // nome letto dagli screen reader
    unit: { type: String, default: '' },
    decimals: { type: Number, default: 1 }, // rulli dei decimali: 2 per i quarti d'ora, 0 per i numeri interi
});

const fondo = computed(() => (props.max > 0 ? props.max : 1));
const disegno = computed(() => quadrante(fondo.value, props.redzone)); // solo numeri formattati: nessun testo esterno
const rulli = computed(() => contatore(props.value, fondo.value, props.decimals));
const clamped = computed(() => Math.max(0, Math.min(fondo.value, props.value)));
</script>

<template>
    <div
        class="ui-gauge"
        :style="{ '--value': clamped / fondo }"
        role="meter"
        :aria-label="label"
        :aria-valuenow="clamped"
        :aria-valuetext="`${NUM.format(value)} su ${NUM.format(max)} ${unit}`.trim()"
        aria-valuemin="0"
        :aria-valuemax="fondo"
    >
        <svg viewBox="0 0 200 200" aria-hidden="true" focusable="false" v-html="disegno" />
        <span class="ui-gauge-val" :class="{ 'is-over': value > max }" aria-hidden="true"><i v-for="(r, i) in rulli" :key="i" :class="r.tipo">{{ r.c }}</i></span>
        <span class="ui-gauge-of" aria-hidden="true">su {{ NUM.format(max) }} {{ unit }}</span>
    </div>
</template>
