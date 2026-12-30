<script setup>
import { provide, useId } from 'vue';

// Contenitore di un campo: etichetta + controllo (slot) + aiuto/errore.
// Il controllo figlio riceve l'id via provide, così label e input restano collegati.
// required: asterisco visivo + aria-required sul controllo.
// group: per più checkbox/radio/switch sotto un'unica etichetta (role="group").
const props = defineProps({
    label: { type: String, default: null },
    help: { type: String, default: null },
    error: { type: String, default: null },
    id: { type: String, default: null },
    wide: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    group: { type: Boolean, default: false },
});

const fieldId = props.id || `ui-${useId()}`;
provide('uiField', {
    id: props.group ? null : fieldId,
    hasError: () => !!props.error,
    describedBy: () => (props.error || props.help ? `${fieldId}-desc` : undefined),
    labelId: () => (props.label ? `${fieldId}-label` : undefined),
    required: () => props.required,
});
</script>

<template>
    <div
        class="ui-field"
        :class="{ 'is-wide': wide }"
        :role="group ? 'group' : undefined"
        :aria-labelledby="group && label ? `${fieldId}-label` : undefined"
        :aria-describedby="group && (error || help) ? `${fieldId}-desc` : undefined"
    >
        <span v-if="label && group" :id="`${fieldId}-label`" class="ui-form-label">{{ label }}<span v-if="required" class="ui-required" aria-hidden="true">*</span></span>
        <label v-else-if="label" :id="`${fieldId}-label`" class="ui-form-label" :for="fieldId">{{ label }}<span v-if="required" class="ui-required" aria-hidden="true">*</span></label>
        <slot :id="fieldId" />
        <span v-if="error" :id="`${fieldId}-desc`" class="ui-feedback" role="alert">{{ error }}</span>
        <span v-else-if="help" :id="`${fieldId}-desc`" class="ui-help">{{ help }}</span>
    </div>
</template>
