<script setup>
defineProps({
    modelValue: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    id: { type: String, default: null },
});

defineEmits(['update:modelValue']);
</script>

<template>
    <UiSwitch
        :id="id"
        :model-value="modelValue"
        :disabled="disabled"
        @update:model-value="$emit('update:modelValue', $event)"
    >
        <slot />
    </UiSwitch>
</template>
