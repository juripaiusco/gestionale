<script setup>
// variant: primary | info | success | warning | danger | soft | inset (vuoto = neutro)
defineProps({
    variant: { type: String, default: null },
    dot: { type: Boolean, default: false },
    code: { type: Boolean, default: false },
    size: { type: String, default: null }, // lg
});
</script>

<template>
    <span class="ui-badge" :class="[variant && `ui-badge-${variant}`, size && `ui-badge-${size}`, { 'ui-badge-dot': dot, 'ui-badge-code': code }]"><slot /></span>
</template>
