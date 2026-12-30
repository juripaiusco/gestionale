<script setup>
// Filtri segmentati Montagna (.ui-segmented) con eventuale conteggio.
defineProps({
    modelValue: { type: [String, Number], required: true },
    // [{ id, label, count? }]
    tabs: { type: Array, required: true },
});

defineEmits(['update:modelValue']);
</script>

<template>
    <div class="ui-segmented ui-segmented-sm pl-filter-tabs" role="tablist">
        <button
            v-for="t in tabs"
            :key="t.id"
            type="button"
            role="tab"
            :class="{ 'is-active': modelValue === t.id }"
            :aria-selected="String(modelValue === t.id)"
            @click="$emit('update:modelValue', t.id)"
        >
            {{ t.label }}
            <span v-if="t.count !== undefined" class="ui-badge">{{ t.count }}</span>
        </button>
    </div>
</template>
