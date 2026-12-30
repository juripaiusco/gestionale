<script setup>
// variant: primary | info | success | warning | danger | soft | inset (vuoto = neutro)
defineProps({
    variant: { type: String, default: null },
    dot: { type: Boolean, default: false },
    square: { type: Boolean, default: false },
    code: { type: Boolean, default: false },
    size: { type: String, default: null }, // lg
});
</script>

<template>
    <span class="ui-badge" :class="[variant && `ui-badge-${variant}`, size && `ui-badge-${size}`, { 'ui-badge-dot': dot, 'is-square': square, 'ui-badge-code': code }]"><slot /></span>
</template>
