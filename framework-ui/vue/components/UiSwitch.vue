<script setup>
// Interruttore: pista incassata e pomello. size="lg" = versione grande da landing.
// Senza testo nello slot passa aria-label.
defineProps({
    modelValue: { type: Boolean, default: false },
    size: { type: String, default: null },
    disabled: { type: Boolean, default: false },
    ariaLabel: { type: String, default: null },
});

defineEmits(['update:modelValue']);
</script>

<template>
    <label class="ui-switch" :class="size && `ui-switch-${size}`">
        <input type="checkbox" role="switch" :checked="modelValue" :disabled="disabled" :aria-label="ariaLabel" @change="$emit('update:modelValue', $event.target.checked)" />
        <span class="ui-switch-track" />
        <slot />
    </label>
</template>
