<script setup>
import { useField } from './useField.js';

// Campo di testo incassato. Gli slot #prefix e #suffix lo trasformano in input group
// (es. "€" davanti, "+ IVA" dietro, un'icona di ricerca o un bottone).
const props = defineProps({
    modelValue: { type: [String, Number], default: '' },
    type: { type: String, default: 'text' },
    size: { type: String, default: null }, // sm | lg
    pill: { type: Boolean, default: false },
    invalid: { type: Boolean, default: false },
    valid: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    id: { type: String, default: null },
    required: { type: Boolean, default: false },
});

defineEmits(['update:modelValue']);
defineOptions({ inheritAttrs: false });

const { id, invalid, describedBy, required } = useField(props);
</script>

<template>
    <span
        v-if="$slots.prefix || $slots.suffix"
        class="ui-input-group"
        :class="[size && `ui-input-${size}`, { 'ui-input-pill': pill, 'is-invalid': invalid, 'is-valid': valid, 'is-disabled': disabled }]"
    >
        <span v-if="$slots.prefix" class="ui-input-group-text"><slot name="prefix" /></span>
        <input
            v-bind="$attrs"
            :id="id"
            class="ui-input"
            :type="type"
            :value="modelValue"
            :disabled="disabled || undefined"
            :aria-invalid="invalid || undefined"
            :aria-describedby="describedBy"
            :aria-required="required || undefined"
            :required="$props.required || undefined"
            @input="$emit('update:modelValue', $event.target.value)"
        />
        <span v-if="$slots.suffix" class="ui-input-group-text"><slot name="suffix" /></span>
    </span>
    <input
        v-else
        v-bind="$attrs"
        :id="id"
        class="ui-input"
        :class="[size && `ui-input-${size}`, { 'ui-input-pill': pill, 'is-invalid': invalid, 'is-valid': valid }]"
        :type="type"
        :value="modelValue"
        :disabled="disabled || undefined"
        :aria-invalid="invalid || undefined"
        :aria-describedby="describedBy"
        :aria-required="required || undefined"
        :required="$props.required || undefined"
        @input="$emit('update:modelValue', $event.target.value)"
    />
</template>
