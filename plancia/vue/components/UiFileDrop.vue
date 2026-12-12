<script setup>
import { computed, ref, useId } from 'vue';
import { useField } from './useField.js';

// Zona di caricamento: clic o trascinamento. Emette la lista di File.
const props = defineProps({
    modelValue: { type: Array, default: () => [] },
    accept: { type: String, default: null },
    multiple: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    invalid: { type: Boolean, default: false },
    id: { type: String, default: null },
    required: { type: Boolean, default: false },
    text: { type: String, default: 'Trascina qui il file o' },
    action: { type: String, default: 'scegli un file' },
});

const emit = defineEmits(['update:modelValue']);
const { id, labelId, invalid, describedBy, required } = useField(props);
// l'id va sull'input file, così <label for> apre la scelta; la zona prende il nome da etichetta + testo
const textId = `ui-drop-${useId()}`;
const labelledBy = computed(() => (labelId.value ? `${labelId.value} ${textId}` : undefined));
const over = ref(false);
const input = ref(null);

function pick(files) {
    if (props.disabled) {
        return;
    }
    emit('update:modelValue', props.multiple ? [...files] : [...files].slice(0, 1));
}

function openPicker() {
    if (!props.disabled) {
        input.value?.click();
    }
}

function onDrop(event) {
    over.value = false;
    if (!props.disabled) {
        pick(event.dataTransfer.files);
    }
}
</script>

<template>
    <div
        class="ui-drop"
        :class="{ 'is-over': over && !disabled, 'is-disabled': disabled, 'is-invalid': invalid }"
        role="button"
        :tabindex="disabled ? -1 : 0"
        :aria-labelledby="labelledBy"
        :aria-disabled="disabled || undefined"
        :aria-invalid="invalid || undefined"
        :aria-describedby="describedBy"
        @click="$event.target !== input && openPicker()"
        @keydown.enter.space.prevent="openPicker()"
        @dragenter.prevent="!disabled && (over = true)"
        @dragover.prevent="!disabled && (over = true)"
        @dragleave.prevent="over = false"
        @drop.prevent="onDrop"
    >
        <input :id="id" ref="input" type="file" tabindex="-1" aria-hidden="true" :accept="accept" :multiple="multiple" :disabled="disabled || undefined" @change="pick($event.target.files)" />
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M7 9l5-5 5 5M5 20h14" /></svg>
        <!-- aria-required non vale su role=button: l'obbligo lo dice il testo, letto nel nome della zona -->
        <span :id="textId">{{ text }} <b>{{ action }}</b><span v-if="required" class="ui-sr-only"> (obbligatorio)</span></span>
        <span v-if="modelValue.length" class="ui-help">{{ modelValue.map((f) => f.name).join(', ') }}</span>
    </div>
</template>
