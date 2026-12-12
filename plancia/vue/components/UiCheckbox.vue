<script setup>
import { useField } from './useField.js';

// Checkbox o radio. Per i radio: <UiCheckbox radio v-model="scelta" value="anticipata">…
const props = defineProps({
    modelValue: { type: [Boolean, String, Number, Array], default: false },
    value: { type: [String, Number, Boolean], default: true },
    radio: { type: Boolean, default: false },
    name: { type: String, default: null },
    disabled: { type: Boolean, default: false },
    invalid: { type: Boolean, default: false },
    id: { type: String, default: null },
    required: { type: Boolean, default: false },
    ariaLabel: { type: String, default: null },
});

const emit = defineEmits(['update:modelValue']);
const { id, invalid, describedBy, required } = useField(props);

function isChecked() {
    if (props.radio) {
        return props.modelValue === props.value;
    }
    if (Array.isArray(props.modelValue)) {
        return props.modelValue.includes(props.value);
    }
    return !!props.modelValue;
}

function onChange(event) {
    if (props.radio) {
        emit('update:modelValue', props.value);
    } else if (Array.isArray(props.modelValue)) {
        const set = new Set(props.modelValue);
        event.target.checked ? set.add(props.value) : set.delete(props.value);
        emit('update:modelValue', [...set]);
    } else {
        emit('update:modelValue', event.target.checked);
    }
}
</script>

<template>
    <label class="ui-check" :class="{ 'ui-check-radio': radio }">
        <input
            :id="radio ? props.id : id"
            :type="radio ? 'radio' : 'checkbox'"
            :name="name"
            :checked="isChecked()"
            :disabled="disabled || undefined"
            :aria-label="ariaLabel"
            :aria-invalid="invalid || undefined"
            :aria-describedby="describedBy"
            :aria-required="required || undefined"
            :required="$props.required || undefined"
            @change="onChange"
        />
        <span class="ui-check-box" />
        <slot />
    </label>
</template>
