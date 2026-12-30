<script setup>
import { computed, provide, useId } from 'vue';

// Contenitore di UiAccordionItem, su <details> nativi: niente JavaScript per aprire e chiudere.
// Senza multiple tutte le voci condividono lo stesso name, così il browser ne tiene aperta una sola.
const props = defineProps({ multiple: { type: Boolean, default: false } });
const groupId = `ui-acc-${useId()}`;

provide('uiAccordionName', computed(() => (props.multiple ? null : groupId)));
</script>

<template>
    <div class="ui-accordion"><slot /></div>
</template>
