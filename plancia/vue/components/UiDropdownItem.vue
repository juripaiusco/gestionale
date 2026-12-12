<script setup>
// Voce del dropdown. danger = rossa; shortcut = tasto mostrato a destra.
const props = defineProps({
    danger: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    shortcut: { type: String, default: null },
    href: { type: String, default: null },
    as: { type: [String, Object], default: null },
});

const emit = defineEmits(['click']);

function onClick(event) {
    if (props.disabled) {
        event.preventDefault();
        event.stopPropagation();
        return;
    }
    emit('click', event);
}
</script>

<template>
    <component
        :is="as || (href ? 'a' : 'button')"
        :href="disabled ? undefined : href"
        :type="as || href ? undefined : 'button'"
        :disabled="!as && !href && disabled ? true : undefined"
        :aria-disabled="disabled || undefined"
        class="ui-dropdown-item"
        :class="{ 'is-danger': danger }"
        role="menuitem"
        tabindex="-1"
        @click="onClick"
    >
        <slot name="icon" />
        <slot />
        <span v-if="shortcut" class="ui-kbd">{{ shortcut }}</span>
    </component>
</template>
