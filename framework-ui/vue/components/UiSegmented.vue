<script setup>
import { computed } from 'vue';

// Controllo segmentato / filtri a pillola.
// options: [{ value, label, count? }]
const props = defineProps({
    modelValue: { type: [String, Number, null], default: null },
    options: { type: Array, required: true },
    label: { type: String, default: null },
});

defineEmits(['update:modelValue']);

const items = computed(() => props.options.map((o) => (typeof o === 'object' ? o : { value: o, label: o })));
</script>

<template>
    <div class="ui-segmented" role="radiogroup" :aria-label="label">
        <button
            v-for="o in items"
            :key="o.value"
            type="button"
            role="radio"
            :aria-checked="o.value === modelValue"
            :class="{ 'is-active': o.value === modelValue }"
            @click="$emit('update:modelValue', o.value)"
        >
            {{ o.label }}
            <span v-if="o.count !== undefined" class="ui-badge">{{ o.count }}</span>
        </button>
    </div>
</template>
