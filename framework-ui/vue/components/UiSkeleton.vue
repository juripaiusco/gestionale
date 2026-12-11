<script setup>
// shape: line | title | circle. lines > 1 ripete le righe (l'ultima più corta).
defineProps({
    shape: { type: String, default: 'line' },
    lines: { type: Number, default: 1 },
    width: { type: String, default: null },
});
</script>

<template>
    <span v-if="shape === 'circle'" class="ui-skeleton ui-skeleton-circle" aria-hidden="true" />
    <span v-else-if="shape === 'title'" class="ui-skeleton ui-skeleton-title" :style="width && { width }" aria-hidden="true" />
    <span v-else class="ui-stack" style="--ui-gap: 10px" aria-hidden="true">
        <span v-for="n in lines" :key="n" class="ui-skeleton" :style="{ width: n === lines && lines > 1 ? '70%' : width }" />
    </span>
</template>
