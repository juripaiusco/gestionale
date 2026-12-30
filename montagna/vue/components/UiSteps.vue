<script setup>
// Stepper: steps = ['Richiesta', 'Offerta', …], current = indice (0-based) del passo in corso.
defineProps({
    steps: { type: Array, required: true },
    current: { type: Number, default: 0 },
});
</script>

<template>
    <ol class="ui-steps">
        <li
            v-for="(s, i) in steps"
            :key="i"
            class="ui-step"
            :class="{ 'is-done': i < current, 'is-current': i === current }"
            :aria-current="i === current ? 'step' : undefined"
        >{{ s }}</li>
    </ol>
</template>
