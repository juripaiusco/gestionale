<script setup>
defineProps({ removable: { type: Boolean, default: true } });
defineEmits(['remove']);
</script>

<template>
    <span class="ui-chip">
        <slot />
        <button v-if="removable" type="button" aria-label="Rimuovi" @click="$emit('remove')">
            <svg viewBox="0 0 10 10" stroke="currentColor" stroke-width="1.5"><path d="M2 2l6 6M8 2 2 8" /></svg>
        </button>
    </span>
</template>
