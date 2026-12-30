<script setup>
import { inject, unref } from 'vue';

const props = defineProps({
    title: { type: String, required: true },
    open: { type: Boolean, default: false },
});

defineEmits(['update:open']);

const name = inject('uiAccordionName', null);
</script>

<template>
    <details class="ui-accordion-item" :name="unref(name) || undefined" :open="props.open" @toggle="$emit('update:open', $event.target.open)">
        <summary class="ui-accordion-head">{{ title }}</summary>
        <div class="ui-accordion-body"><slot /></div>
    </details>
</template>
