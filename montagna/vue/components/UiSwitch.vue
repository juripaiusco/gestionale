<script setup>
import { useField } from './useField.js';

// Interruttore: pista incassata e pomello. size="lg" = versione grande da landing.
// Senza testo nello slot passa aria-label.
const props = defineProps({
    modelValue: { type: Boolean, default: false },
    size: { type: String, default: null },
    disabled: { type: Boolean, default: false },
    invalid: { type: Boolean, default: false },
    id: { type: String, default: null },
    required: { type: Boolean, default: false },
    ariaLabel: { type: String, default: null },
});

defineEmits(['update:modelValue']);

const { id, invalid, describedBy, required } = useField(props);
</script>

<template>
    <label class="ui-switch" :class="size && `ui-switch-${size}`">
        <input
            :id="id"
            type="checkbox"
            role="switch"
            :checked="modelValue"
            :disabled="disabled || undefined"
            :aria-label="ariaLabel"
            :aria-invalid="invalid || undefined"
            :aria-describedby="describedBy"
            :aria-required="required || undefined"
            :required="$props.required || undefined"
            @change="$emit('update:modelValue', $event.target.checked)"
        />
        <span class="ui-switch-track" />
        <slot />
    </label>
</template>
