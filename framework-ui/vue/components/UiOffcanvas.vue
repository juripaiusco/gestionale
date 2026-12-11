<script setup>
import { onBeforeUnmount, watch } from 'vue';
import UiClose from './UiClose.vue';

// Pannello laterale (es. "Registra ore"). side: end (destra) | start (sinistra).
const props = defineProps({
    modelValue: { type: Boolean, default: false },
    title: { type: String, default: null },
    side: { type: String, default: 'end' },
});

const emit = defineEmits(['update:modelValue', 'close']);

function close() {
    emit('update:modelValue', false);
    emit('close');
}

function onKey(event) {
    if (event.key === 'Escape') {
        close();
    }
}

watch(
    () => props.modelValue,
    (open) => {
        document.documentElement.style.overflow = open ? 'hidden' : '';
        open ? document.addEventListener('keydown', onKey) : document.removeEventListener('keydown', onKey);
    },
);

onBeforeUnmount(() => {
    document.removeEventListener('keydown', onKey);
    document.documentElement.style.overflow = '';
});
</script>

<template>
    <Teleport to="body">
        <div class="ui-root" style="display: contents">
            <div class="ui-backdrop" :class="{ 'is-open': modelValue }" @click="close" />
            <aside
                class="ui-offcanvas"
                :class="{ 'is-open': modelValue, 'is-start': side === 'start' }"
                role="dialog"
                aria-modal="true"
                :aria-hidden="!modelValue"
                :aria-label="title"
            >
                <div class="ui-modal-head">
                    <h3 v-if="title" class="ui-modal-title">{{ title }}</h3>
                    <UiClose @click="close" />
                </div>
                <div class="ui-modal-body"><slot /></div>
                <div v-if="$slots.foot" class="ui-modal-foot"><slot name="foot" :close="close" /></div>
            </aside>
        </div>
    </Teleport>
</template>
