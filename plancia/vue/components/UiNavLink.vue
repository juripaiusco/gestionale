<script setup>
import UiBadge from './UiBadge.vue';

// Voce della sidebar. Icona nello slot #icon, contatore opzionale.
// Con Inertia: <UiNavLink :as="Link" :href="route('clienti')" :active="route().current('clienti*')">
defineProps({
    href: { type: String, default: '#' },
    active: { type: Boolean, default: false },
    badge: { type: [String, Number], default: null },
    badgeVariant: { type: String, default: null },
    as: { type: [String, Object], default: 'a' },
});
</script>

<template>
    <component :is="as" :href="href" class="ui-nav-link" :class="{ 'is-active': active }" :aria-current="active ? 'page' : undefined">
        <slot name="icon" />
        <slot />
        <UiBadge v-if="badge !== null" :variant="badgeVariant">{{ badge }}</UiBadge>
    </component>
</template>
