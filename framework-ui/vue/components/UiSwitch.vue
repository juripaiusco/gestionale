<script setup>
// Interruttore: pista incassata e pomello. size="lg" è quello della card Breakers.
defineProps({
    modelValue: { type: Boolean, default: false },
    size: { type: String, default: null },
    disabled: { type: Boolean, default: false },
});

defineEmits(['update:modelValue']);
</script>

<template>
    <label class="ui-switch" :class="size && `ui-switch-${size}`">
        <input type="checkbox" role="switch" :checked="modelValue" :disabled="disabled" @change="$emit('update:modelValue', $event.target.checked)" />
        <span class="ui-switch-track" />
        <slot />
    </label>
</template>
