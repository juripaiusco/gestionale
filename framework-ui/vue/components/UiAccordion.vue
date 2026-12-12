<script setup>
import { provide, useId } from 'vue';

// Contenitore di UiAccordionItem, su <details> nativi: niente JavaScript per aprire e chiudere.
// Senza multiple tutte le voci condividono lo stesso name, così il browser ne tiene aperta una sola.
const props = defineProps({ multiple: { type: Boolean, default: false } });

provide('uiAccordionName', props.multiple ? null : `ui-acc-${useId()}`);
</script>

<template>
    <div class="ui-accordion"><slot /></div>
</template>
