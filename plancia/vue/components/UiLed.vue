<script setup>
import { computed } from 'vue';

// Spia di stato: diodo in una ghiera di metallo, spento a lente scura, acceso con la luce attorno.
// Il significato sta nella label (letta dagli screen reader), mai nel solo colore.
const props = defineProps({
    state: { type: String, default: 'off' }, // 'off' | 'ok' | 'warn' | 'danger' | 'signal'
    label: { type: String, required: true },
    on: { type: Boolean, default: true }, // false: lente spenta, ma del suo colore
    blink: { type: Boolean, default: false },
});

const on = computed(() => props.on && props.state !== 'off');
const classes = computed(() => [
    'ui-led',
    props.state !== 'off' ? `is-${props.state}` : null,
    { 'is-on': on.value, 'is-blink': props.blink && on.value },
]);
</script>

<template>
    <span :class="classes" role="img" :aria-label="label" />
</template>
