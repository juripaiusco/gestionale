<script setup>
import { computed } from 'vue';

// Barra a segmenti: riempimento discreto con il valore esatto accanto.
const props = defineProps({
    value: { type: Number, default: 0 },
    max: { type: Number, default: 100 },
    segments: { type: Number, default: 10 },
    tone: { type: String, default: '' }, // 'success' | 'warn' | 'danger'
    showValue: { type: Boolean, default: true }, // false se il valore è già scritto accanto
    label: { type: String, default: 'Avanzamento' }, // nome letto dagli screen reader
});

const ratio = computed(() => (props.max > 0 ? Math.max(0, Math.min(1, props.value / props.max)) : 0));
const style = computed(() => ({ '--value': ratio.value, '--segments': Math.max(1, props.segments) }));
const clamped = computed(() => Math.max(0, Math.min(props.max, props.value)));
const outOfScale = computed(() => props.value < 0 || props.value > props.max);
const fmt = (n) => Number(n).toLocaleString('it-IT', { maximumFractionDigits: 1 });
const realValueText = computed(() => `${fmt(props.value)} / ${fmt(props.max)}`);
</script>

<template>
    <div class="ui-segbar-box">
        <span
            class="ui-segbar"
            :class="tone ? `is-${tone}` : null"
            :style="style"
            role="meter"
            :aria-label="label"
            :aria-valuenow="clamped"
            :aria-valuetext="outOfScale || !showValue ? realValueText : undefined"
            aria-valuemin="0"
            :aria-valuemax="max"
        />
        <span v-if="showValue" class="ui-segbar-val">{{ fmt(value) }} / {{ fmt(max) }}</span>
    </div>
</template>
