<script setup>
import { computed } from 'vue';
import { NUM, quadrante } from './strumenti.js';

// Quadrante tondo con scala a 240° e zona rossa (es. ore usate su ore vendute).
// L'ago serve alla lettura rapida: il valore esatto è stampato sul quadrante.
const props = defineProps({
    value: { type: Number, default: 0 },
    max: { type: Number, default: 100 },
    redzone: { type: Number, default: 0.8 }, // frazione della scala da cui inizia il rosso; 1 = nessuna
    label: { type: String, default: 'Valore' }, // nome letto dagli screen reader
    unit: { type: String, default: '' },
});

const fondo = computed(() => (props.max > 0 ? props.max : 1));
const scala = computed(() => quadrante(fondo.value, props.redzone));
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
        <svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">
            <path class="ui-gauge-red" :d="scala.rossa" />
            <path class="ui-gauge-scale" :d="scala.scala" />
            <path class="ui-gauge-ticks" :d="scala.fini" />
            <path class="ui-gauge-ticks is-major" :d="scala.lunghe" />
            <!-- solo numeri formattati da quadrante(): nessun testo esterno -->
            <g class="ui-gauge-nums" v-html="scala.numeri" />
            <path class="ui-gauge-needle is-shadow" :d="scala.ago" />
            <path class="ui-gauge-needle" :d="scala.ago" />
            <circle class="ui-gauge-hub" cx="100" cy="100" r="8.5" />
        </svg>
        <span class="ui-gauge-val" :class="{ 'is-over': value > max }" aria-hidden="true">{{ NUM.format(value) }} / {{ NUM.format(max) }}{{ unit ? ` ${unit}` : '' }}</span>
    </div>
</template>
