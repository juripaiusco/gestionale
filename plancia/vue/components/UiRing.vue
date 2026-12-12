<script setup>
import { computed } from 'vue';

// Anello di avanzamento con valore al centro (slot per testo personalizzato).
const props = defineProps({
    value: { type: Number, default: 0 },
    max: { type: Number, default: 100 },
    size: { type: Number, default: 120 },
    thickness: { type: Number, default: 12 },
    color: { type: String, default: null }, // es. 'var(--ui-warning)'
    ariaLabel: { type: String, default: 'Avanzamento' }, // nome letto dagli screen reader
});

const percent = computed(() => (props.max > 0 ? Math.max(0, Math.min(100, (props.value / props.max) * 100)) : 0));
const style = computed(() => ({
    '--v': percent.value,
    '--size': `${props.size}px`,
    '--t': `${props.thickness}px`,
    ...(props.color ? { '--r-c': props.color } : {}),
}));
</script>

<template>
    <div class="ui-ring" :style="style" role="progressbar" :aria-label="ariaLabel" :aria-valuenow="value" aria-valuemin="0" :aria-valuemax="max">
        <b :style="{ fontSize: `${Math.round(size * 0.2)}px` }"><slot>{{ Math.round(percent) }}%</slot></b>
    </div>
</template>
