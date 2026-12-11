<script setup>
defineProps({ label: { type: String, default: null } });
</script>

<template>
    <nav class="ui-nav-group">
        <span v-if="label" class="ui-label">{{ label }}</span>
        <slot />
    </nav>
</template>
