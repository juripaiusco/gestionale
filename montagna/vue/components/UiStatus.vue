<script setup>
// Riga di stato: puntino incassato (live = pulsa), testo e etichetta sotto.
defineProps({
    text: { type: String, default: '' },
    label: { type: String, default: '' },
    live: { type: Boolean, default: false },
});
</script>

<template>
    <div class="ui-status">
        <span class="ui-dish" :class="{ 'is-live': live }" />
        <b><slot>{{ text }}</slot></b>
        <span class="ui-label"><slot name="label">{{ label }}</slot></span>
    </div>
</template>
