<script setup>
import { useField } from './useField.js';

const props = defineProps({
    modelValue: { type: String, default: '' },
    rows: { type: Number, default: 4 },
    invalid: { type: Boolean, default: false },
    id: { type: String, default: null },
    required: { type: Boolean, default: false },
});

defineEmits(['update:modelValue']);

const { id, invalid, describedBy, required } = useField(props);
</script>

<template>
    <textarea
        :id="id"
        class="ui-textarea"
        :class="{ 'is-invalid': invalid }"
        :rows="rows"
        :value="modelValue"
        :aria-invalid="invalid || undefined"
        :aria-describedby="describedBy"
        :aria-required="required || undefined"
        :required="$props.required || undefined"
        @input="$emit('update:modelValue', $event.target.value)"
    />
</template>
