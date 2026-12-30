<script setup>
// variant: ring (default) | drop (goccia che pulsa)
defineProps({
    variant: { type: String, default: 'ring' },
    size: { type: String, default: null }, // lg
    ariaLabel: { type: String, default: 'Caricamento' },
});
</script>

<template>
    <span
        :class="variant === 'drop' ? 'ui-drop-loader' : ['ui-spinner', size && `ui-spinner-${size}`]"
        role="status"
        :aria-label="ariaLabel"
    />
</template>
