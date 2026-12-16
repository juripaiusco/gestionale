<script setup>
import { computed } from 'vue';

// Quadrante a semicerchio con zona rossa di fondo scala (es. ore consumate / ore del pacchetto).
// L'ago è solo per la lettura rapida: il valore esatto resta scritto sotto lo strumento.
const props = defineProps({
    value: { type: Number, default: 0 },
    max: { type: Number, default: 100 },
    redzone: { type: Number, default: 0.8 }, // frazione di fondo scala da cui inizia il cremisi
    label: { type: String, default: 'Valore' }, // nome letto dagli screen reader
    unit: { type: String, default: '' },
});

const ratio = computed(() => (props.max > 0 ? Math.max(0, Math.min(1, props.value / props.max)) : 0));
const style = computed(() => ({ '--value': ratio.value, '--redzone': props.redzone }));
const clamped = computed(() => Math.max(0, Math.min(props.max, props.value)));
const outOfScale = computed(() => props.value < 0 || props.value > props.max);
const fmt = (n) => Number(n).toLocaleString('it-IT', { maximumFractionDigits: 1 });
const realValueText = computed(() => `${fmt(props.value)}${props.unit ? ` ${props.unit}` : ''}`);
</script>

<template>
    <div
        class="ui-gauge"
        :style="style"
        role="meter"
        :aria-label="label"
        :aria-valuenow="clamped"
        :aria-valuetext="outOfScale ? realValueText : undefined"
        aria-valuemin="0"
        :aria-valuemax="max"
    >
        <i aria-hidden="true" />
        <span class="ui-gauge-val">{{ fmt(value) }}<template v-if="unit"> {{ unit }}</template></span>
    </div>
</template>
