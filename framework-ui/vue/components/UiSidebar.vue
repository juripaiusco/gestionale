<script setup>
// Sidebar dell'app. Slot: #brand, default (gruppi di UiNavLink), #foot.
</script>

<template>
    <aside class="ui-sidebar">
        <slot name="brand" />
        <slot />
        <div v-if="$slots.foot" class="ui-sidebar-foot"><slot name="foot" /></div>
    </aside>
</template>
