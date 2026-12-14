<script setup>
import UiBadge from './UiBadge.vue';

// Voce della sidebar. Icona nello slot #icon, contatore opzionale.
// Con Inertia: <UiNavLink :as="Link" :href="route('clienti')" :active="route().current('clienti*')">
defineProps({
    href: { type: String, default: '#' },
    active: { type: Boolean, default: false },
    loading: { type: Boolean, default: false },
    badge: { type: [String, Number], default: null },
    badgeVariant: { type: String, default: null },
    as: { type: [String, Object], default: 'a' },
});
</script>

<template>
    <component
        :is="as"
        :href="href"
        class="ui-nav-link"
        :class="{ 'is-active': active, 'is-loading': loading }"
        :aria-current="active ? 'page' : undefined"
        :aria-busy="loading || undefined"
    >
        <span v-if="loading" class="ui-nav-spinner" aria-hidden="true" />
        <slot v-else name="icon" />
        <slot />
        <UiBadge v-if="badge !== null" :variant="badgeVariant">{{ badge }}</UiBadge>
    </component>
</template>
