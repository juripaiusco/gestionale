<script setup>
import { provide, useId } from 'vue';

// Contenitore di un campo: etichetta + controllo (slot) + aiuto/errore.
// Il controllo figlio riceve l'id via provide, così label e input restano collegati.
const props = defineProps({
    label: { type: String, default: null },
    help: { type: String, default: null },
    error: { type: String, default: null },
    id: { type: String, default: null },
    wide: { type: Boolean, default: false },
});

const fieldId = props.id || `ui-${useId()}`;
provide('uiField', { id: fieldId, hasError: () => !!props.error, describedBy: `${fieldId}-desc` });
</script>

<template>
    <div class="ui-field" :class="{ 'is-wide': wide }">
        <label v-if="label" class="ui-form-label" :for="fieldId">{{ label }}</label>
        <slot :id="fieldId" />
        <span v-if="error" :id="`${fieldId}-desc`" class="ui-feedback" role="alert">{{ error }}</span>
        <span v-else-if="help" :id="`${fieldId}-desc`" class="ui-help">{{ help }}</span>
    </div>
</template>
