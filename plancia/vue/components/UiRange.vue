<script setup>
import { useField } from './useField.js';

const props = defineProps({
    modelValue: { type: Number, default: 0 },
    min: { type: Number, default: 0 },
    max: { type: Number, default: 100 },
    step: { type: Number, default: 1 },
    id: { type: String, default: null },
});

defineEmits(['update:modelValue']);

const { id, describedBy } = useField(props);
</script>

<template>
    <input
        :id="id"
        class="ui-range"
        type="range"
        :min="min"
        :max="max"
        :step="step"
        :value="modelValue"
        :aria-describedby="describedBy"
        @input="$emit('update:modelValue', Number($event.target.value))"
    />
</template>
