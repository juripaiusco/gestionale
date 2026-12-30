<script setup>
import { computed } from 'vue';

// Barra: canale con una colonna continua e il valore esatto accanto. Oltre il massimo diventa rossa da sola.
const props = defineProps({
    value: { type: Number, default: 0 },
    max: { type: Number, default: 100 },
    unit: { type: String, default: '' },
    mark: { type: Number, default: null }, // tacca sopra il canale, frazione 0–1 (es. 0.75 = pareggio)
    tone: { type: String, default: '' }, // 'success' | 'warn' | 'danger'
    showValue: { type: Boolean, default: true }, // false se il valore è già scritto accanto
    label: { type: String, default: 'Avanzamento' }, // nome letto dagli screen reader
});

const ratio = computed(() => (props.max > 0 ? Math.max(0, Math.min(1, props.value / props.max)) : 0));
const style = computed(() => ({ '--value': ratio.value, '--mark': props.mark ?? undefined }));
const clamped = computed(() => Math.max(0, Math.min(props.max, props.value)));
const outOfScale = computed(() => props.value < 0 || props.value > props.max);
const fmt = (n) => Number(n).toLocaleString('it-IT', { maximumFractionDigits: 1 });
const testo = computed(() => `${fmt(props.value)} / ${fmt(props.max)}${props.unit ? ` ${props.unit}` : ''}`);
</script>

<template>
    <div class="ui-segbar-box">
        <span
            class="ui-segbar"
            :class="[tone || value > max ? `is-${tone || 'danger'}` : null, { 'has-mark': mark !== null }]"
            :style="style"
            role="meter"
            :aria-label="label"
            :aria-valuenow="clamped"
            :aria-valuetext="outOfScale || !showValue || unit ? testo : undefined"
            aria-valuemin="0"
            :aria-valuemax="max"
        />
        <span v-if="showValue" class="ui-segbar-val" :class="{ 'is-over': value > max }">{{ testo }}</span>
    </div>
</template>
