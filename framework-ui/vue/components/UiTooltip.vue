<script setup>
// Tooltip CSS su qualsiasi contenuto: <UiTooltip text="Fatturazione a fine pacchetto">…</UiTooltip>
defineProps({
    text: { type: String, required: true },
    position: { type: String, default: 'top' }, // top | bottom
});
</script>

<template>
    <span :data-ui-tip="text" :data-ui-tip-pos="position === 'bottom' ? 'bottom' : null" style="display: inline-flex"><slot /></span>
</template>
