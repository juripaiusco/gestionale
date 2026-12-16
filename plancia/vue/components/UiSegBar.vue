<script setup>
import { computed } from 'vue';

// Barra a segmenti: riempimento discreto con il valore esatto accanto.
const props = defineProps({
    value: { type: Number, default: 0 },
    max: { type: Number, default: 100 },
    segments: { type: Number, default: 10 },
    tone: { type: String, default: '' }, // 'warn' | 'danger'
    label: { type: String, default: 'Avanzamento' }, // nome letto dagli screen reader
});

const ratio = computed(() => (props.max > 0 ? Math.max(0, Math.min(1, props.value / props.max)) : 0));
const style = computed(() => ({ '--value': ratio.value, '--segments': Math.max(1, props.segments) }));
</script>

<template>
    <div class="ui-segbar-box">
        <span
            class="ui-segbar"
            :class="tone ? `is-${tone}` : null"
            :style="style"
            role="meter"
            :aria-label="label"
            :aria-valuenow="value"
            aria-valuemin="0"
            :aria-valuemax="max"
        />
        <span class="ui-segbar-val">{{ value }} / {{ max }}</span>
    </div>
</template>
