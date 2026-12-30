<script setup>
import { computed } from 'vue';

// Controllo segmentato / filtri a pillola: un gruppo di radio.
// options: [{ value, label, count?, disabled? }]. ariaLabel dà il nome al gruppo (consigliato).
// Tastiera come i radio nativi: un solo Tab entra nel gruppo, le frecce cambiano scelta.
const props = defineProps({
    modelValue: { type: [String, Number, null], default: null },
    options: { type: Array, required: true },
    disabled: { type: Boolean, default: false },
    ariaLabel: { type: String, default: null },
    small: { type: Boolean, default: false },
});

const emit = defineEmits(['update:modelValue']);

const items = computed(() => props.options.map((o) => (typeof o === 'object' ? o : { value: o, label: o })));
const focusable = computed(() => (items.value.some((o) => o.value === props.modelValue) ? props.modelValue : items.value[0]?.value));

function onKey(event) {
    if (props.disabled) {
        return;
    }
    const list = items.value.filter((o) => !o.disabled);
    if (!list.length) {
        return;
    }
    const i = list.findIndex((o) => o.value === props.modelValue);
    const k = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: list.length - 1 }[event.key];
    if (k === undefined) {
        return;
    }
    event.preventDefault();
    const next = list[(k + list.length) % list.length];
    emit('update:modelValue', next.value);
    event.currentTarget.parentElement.children[items.value.indexOf(next)]?.focus();
}
</script>

<template>
    <div class="ui-segmented" :class="{ 'is-disabled': disabled, 'ui-segmented-sm': small }" role="radiogroup" :aria-label="ariaLabel" :aria-disabled="disabled || undefined">
        <button
            v-for="o in items"
            :key="o.value"
            type="button"
            role="radio"
            :disabled="disabled || o.disabled || undefined"
            :aria-checked="o.value === modelValue"
            :tabindex="disabled || o.disabled ? -1 : (o.value === focusable ? 0 : -1)"
            :class="{ 'is-active': o.value === modelValue }"
            @click="!disabled && !o.disabled && $emit('update:modelValue', o.value)"
            @keydown="onKey"
        >
            {{ o.label }}
            <span v-if="o.count !== undefined" class="ui-badge">{{ o.count }}</span>
        </button>
    </div>
</template>
