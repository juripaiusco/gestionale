<script setup>
import { provide, ref } from 'vue';

// Contenitore di UiAccordionItem. multiple = più voci aperte insieme.
const props = defineProps({ multiple: { type: Boolean, default: false } });

const open = ref(new Set());
provide('uiAccordion', {
    isOpen: (id) => open.value.has(id),
    toggle(id) {
        const next = props.multiple ? new Set(open.value) : new Set(open.value.has(id) ? [id] : []);
        next.has(id) ? next.delete(id) : next.add(id);
        open.value = next;
    },
    register(id, initiallyOpen) {
        if (initiallyOpen) {
            open.value = new Set([...(props.multiple ? open.value : []), id]);
        }
    },
});
</script>

<template>
    <div class="ui-accordion"><slot /></div>
</template>
