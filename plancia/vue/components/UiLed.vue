<script setup>
import { computed } from 'vue';

// Spia di stato: spenta incisa nella scocca, accesa con un alone contenuto.
// Il significato sta nella label (letta dagli screen reader), mai nel solo colore.
const props = defineProps({
    state: { type: String, default: 'off' }, // 'off' | 'ok' | 'warn' | 'danger' | 'signal'
    label: { type: String, required: true },
    blink: { type: Boolean, default: false },
});

const on = computed(() => props.state !== 'off');
const classes = computed(() => [
    'ui-led',
    on.value ? `is-${props.state}` : null,
    { 'is-on': on.value, 'is-blink': props.blink && on.value },
]);
</script>

<template>
    <span :class="classes" role="img" :aria-label="label" />
</template>
