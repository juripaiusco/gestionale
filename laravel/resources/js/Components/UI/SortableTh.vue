<script setup>
import { computed } from 'vue';

// <th> ordinabile Montagna (.ui-sort).
const props = defineProps({
    label: { type: String, required: true },
    column: { type: String, required: true },
    sort: { type: String, default: null },
    dir: { type: String, default: 'asc' },
    align: { type: String, default: 'left' }, // left | right
});

defineEmits(['sort']);

const active = computed(() => props.sort === props.column);
const ariaSort = computed(() => (!active.value ? undefined : props.dir === 'asc' ? 'ascending' : 'descending'));
</script>

<template>
    <th scope="col" :class="align === 'right' && 'is-num'" :aria-sort="ariaSort">
        <button
            type="button"
            class="ui-sort"
            :class="{ 'is-asc': active && dir === 'asc', 'is-desc': active && dir === 'desc' }"
            @click="$emit('sort', column)"
        >
            {{ label }}
        </button>
    </th>
</template>
