<script setup>
// Marchio: dischetto inciso + nome. Con Inertia: <UiBrand :as="Link" href="/">.
defineProps({
    name: { type: String, default: '' },
    href: { type: String, default: '/' },
    as: { type: [String, Object], default: 'a' },
    small: { type: Boolean, default: false },
});
</script>

<template>
    <component :is="as" class="ui-brand" :href="href">
        <span class="ui-mark" :class="{ 'ui-mark-sm': small }" />
        <slot>{{ name }}</slot>
    </component>
</template>
