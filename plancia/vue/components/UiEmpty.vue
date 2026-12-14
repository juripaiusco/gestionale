<script setup>
// Stato vuoto: "nulla da segnalare". Lo slot ospita l'azione.
defineProps({
    title: { type: String, default: 'Nulla da segnalare' },
    text: { type: String, default: null },
    small: { type: Boolean, default: false },
});
</script>

<template>
    <div class="ui-empty" :class="{ 'ui-empty-sm': small }">
        <span class="ui-empty-mark" />
        <h4>{{ title }}</h4>
        <p v-if="text">{{ text }}</p>
        <slot />
    </div>
</template>
