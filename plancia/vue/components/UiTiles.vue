<script setup>
// Tessere on/off (card Monitor). v-model = array di booleani.
const props = defineProps({
    modelValue: { type: Array, required: true },
    columns: { type: Number, default: 2 },
    size: { type: Number, default: 96 },
    labels: { type: Array, default: () => [] },
});

const emit = defineEmits(['update:modelValue']);

function toggle(i) {
    const next = [...props.modelValue];
    next[i] = !next[i];
    emit('update:modelValue', next);
}
</script>

<template>
    <div class="ui-tiles" :style="{ '--cols': columns, '--tile': `${size}px` }">
        <button
            v-for="(on, i) in modelValue"
            :key="i"
            type="button"
            class="ui-tile"
            :aria-pressed="on"
            :aria-label="labels[i] || `Controllo ${i + 1}`"
            @click="toggle(i)"
        />
    </div>
</template>
