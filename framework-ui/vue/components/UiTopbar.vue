<script setup>
// Barra superiore. Slot: default (brand, stato, menu separati da <UiVr />) e #end.
defineProps({ sticky: { type: Boolean, default: false } });
</script>

<template>
    <header class="ui-topbar" :class="{ 'is-sticky': sticky }">
        <slot />
        <div v-if="$slots.end" class="ui-topbar-end"><slot name="end" /></div>
    </header>
</template>
