<script setup>
import { computed } from 'vue';
import { useField } from './useField.js';

// options: array di stringhe oppure di { value, label, disabled }.
const props = defineProps({
    modelValue: { type: [String, Number, null], default: null },
    options: { type: Array, default: () => [] },
    placeholder: { type: String, default: null },
    size: { type: String, default: null },
    invalid: { type: Boolean, default: false },
    id: { type: String, default: null },
});

const emit = defineEmits(['update:modelValue']);

const { id, invalid, describedBy } = useField(props);
const items = computed(() => props.options.map((o) => (typeof o === 'object' ? o : { value: o, label: o })));

function onChange(event) {
    const picked = items.value[event.target.selectedIndex - (props.placeholder ? 1 : 0)];
    emit('update:modelValue', picked ? picked.value : null);
}
</script>

<template>
    <select
        :id="id"
        class="ui-select"
        :class="[size && `ui-input-${size}`, { 'is-invalid': invalid }]"
        :aria-invalid="invalid || undefined"
        :aria-describedby="describedBy"
        @change="onChange"
    >
        <option v-if="placeholder" value="" disabled :selected="modelValue === null || modelValue === ''">{{ placeholder }}</option>
        <option v-for="o in items" :key="o.value" :value="o.value" :disabled="o.disabled" :selected="o.value === modelValue">{{ o.label }}</option>
    </select>
</template>
