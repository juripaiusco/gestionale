<script setup>
// Gruppo di voci orizzontali con etichetta sotto (topbar e footer).
// items: [{ label, href, active? }]; con Inertia passa :as="Link".
defineProps({
    items: { type: Array, required: true },
    label: { type: String, default: null },
    as: { type: [String, Object], default: 'a' },
});
</script>

<template>
    <nav class="ui-menu" :aria-label="label || undefined">
        <ul>
            <li v-for="item in items" :key="item.href + item.label">
                <component :is="as" :href="item.href" :class="{ 'is-active': item.active }" :aria-current="item.active ? 'page' : undefined">{{ item.label }}</component>
            </li>
        </ul>
        <span v-if="label" class="ui-label">{{ label }}</span>
    </nav>
</template>
