<script setup>
// Voce del dropdown. danger = rossa; shortcut = tasto mostrato a destra.
defineProps({
    danger: { type: Boolean, default: false },
    shortcut: { type: String, default: null },
    href: { type: String, default: null },
    as: { type: [String, Object], default: null },
});
defineEmits(['click']);
</script>

<template>
    <component
        :is="as || (href ? 'a' : 'button')"
        :href="href"
        :type="as || href ? undefined : 'button'"
        class="ui-dropdown-item"
        :class="{ 'is-danger': danger }"
        role="menuitem"
        tabindex="-1"
        @click="$emit('click', $event)"
    >
        <slot name="icon" />
        <slot />
        <span v-if="shortcut" class="ui-kbd">{{ shortcut }}</span>
    </component>
</template>
