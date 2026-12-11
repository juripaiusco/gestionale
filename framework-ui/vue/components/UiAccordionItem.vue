<script setup>
import { computed, inject, useId } from 'vue';

const props = defineProps({
    title: { type: String, required: true },
    open: { type: Boolean, default: false },
});

const id = useId();
const acc = inject('uiAccordion');
acc.register(id, props.open);
const isOpen = computed(() => acc.isOpen(id));
</script>

<template>
    <div class="ui-accordion-item" :class="{ 'is-open': isOpen }">
        <button type="button" class="ui-accordion-head" :aria-expanded="isOpen" :aria-controls="`${id}-body`" @click="acc.toggle(id)">{{ title }}</button>
        <div :id="`${id}-body`" class="ui-accordion-body" role="region"><div><slot /></div></div>
    </div>
</template>
