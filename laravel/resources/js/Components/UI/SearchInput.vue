<script setup>
import Icon from '@/Components/Icon.vue';

// Campo di ricerca Montagna incassato senza bordo (--ui-inset-field).
defineProps({
    modelValue: { type: String, default: '' },
    placeholder: { type: String, default: 'Cerca…' },
});

defineEmits(['update:modelValue', 'clear']);
</script>

<template>
    <UiInput
        :model-value="modelValue"
        size="sm"
        type="search"
        :placeholder="placeholder"
        :aria-label="placeholder"
        @update:model-value="$emit('update:modelValue', $event)"
    >
        <template #prefix>
            <Icon name="search" :size="15" />
        </template>
        <template v-if="modelValue" #suffix>
            <button
                type="button"
                class="pl-search-clear"
                aria-label="Cancella ricerca"
                @click="$emit('clear')"
            >
                <Icon name="x" :size="14" />
            </button>
        </template>
    </UiInput>
</template>
