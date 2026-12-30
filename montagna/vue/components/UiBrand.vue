<script setup>
// Marchio: wordmark inciso (default) o logo quadrato P (prop mark). Con Inertia: <UiBrand :as="Link" href="/" name="Montagna" />.
import { computed } from 'vue';

const props = defineProps({
    name: { type: String, default: '' },
    href: { type: String, default: '/' },
    as: { type: [String, Object], default: 'a' },
    small: { type: Boolean, default: false },
    large: { type: Boolean, default: false },
    mark: { type: [Boolean, String], default: false },
});

const markLetter = computed(() => (typeof props.mark === 'string' && props.mark ? props.mark : 'P'));
</script>

<template>
    <component :is="as" class="ui-brand" :class="{ 'ui-brand-sm': small }" :href="href">
        <span
            v-if="mark"
            class="ui-mark"
            :class="{ 'ui-mark-sm': small, 'ui-mark-lg': large }"
            :aria-hidden="Boolean(name || $slots.default) || undefined"
        >{{ markLetter }}</span>
        <slot>{{ name }}</slot>
    </component>
</template>
