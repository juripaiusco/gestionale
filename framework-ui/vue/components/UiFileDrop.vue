<script setup>
import { ref } from 'vue';

// Zona di caricamento: clic o trascinamento. Emette la lista di File.
const props = defineProps({
    modelValue: { type: Array, default: () => [] },
    accept: { type: String, default: null },
    multiple: { type: Boolean, default: false },
    text: { type: String, default: 'Trascina qui il file o' },
    action: { type: String, default: 'scegli un file' },
});

const emit = defineEmits(['update:modelValue']);
const over = ref(false);
const input = ref(null);

function pick(files) {
    emit('update:modelValue', props.multiple ? [...files] : [...files].slice(0, 1));
}

function onDrop(event) {
    over.value = false;
    pick(event.dataTransfer.files);
}
</script>

<template>
    <div
        class="ui-drop"
        :class="{ 'is-over': over }"
        role="button"
        tabindex="0"
        @click="$event.target !== input && input.click()"
        @keydown.enter.space.prevent="input.click()"
        @dragenter.prevent="over = true"
        @dragover.prevent="over = true"
        @dragleave.prevent="over = false"
        @drop.prevent="onDrop"
    >
        <input ref="input" type="file" tabindex="-1" aria-hidden="true" :accept="accept" :multiple="multiple" @change="pick($event.target.files)" />
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M7 9l5-5 5 5M5 20h14" /></svg>
        <span>{{ text }} <b>{{ action }}</b></span>
        <span v-if="modelValue.length" class="ui-help">{{ modelValue.map((f) => f.name).join(', ') }}</span>
    </div>
</template>
