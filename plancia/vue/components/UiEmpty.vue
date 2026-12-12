<script setup>
// Stato vuoto: "acqua ferma". Lo slot ospita l'azione.
defineProps({
    title: { type: String, default: 'Acqua ferma' },
    text: { type: String, default: null },
});
</script>

<template>
    <div class="ui-empty">
        <span class="ui-empty-mark" />
        <h4>{{ title }}</h4>
        <p v-if="text">{{ text }}</p>
        <slot />
    </div>
</template>
