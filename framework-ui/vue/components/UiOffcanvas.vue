<script setup>
import { nextTick, onBeforeUnmount, ref, useId, watch } from 'vue';
import UiClose from './UiClose.vue';

// Pannello laterale (es. "Registra ore") su <dialog> nativo: focus intrappolato,
// sfondo inerte, Esc e ritorno del focus gestiti dal browser.
// side: end (destra) | start (sinistra). Senza title passa aria-label.
const props = defineProps({
    modelValue: { type: Boolean, default: false },
    title: { type: String, default: null },
    ariaLabel: { type: String, default: null },
    side: { type: String, default: 'end' },
    closeOnBackdrop: { type: Boolean, default: true },
});

const emit = defineEmits(['update:modelValue', 'close']);
const dialog = ref(null);
const titleId = `ui-off-${useId()}`;

watch(
    () => props.modelValue,
    async (open) => {
        await nextTick();
        if (!dialog.value) {
            return;
        }
        if (open && !dialog.value.open) {
            dialog.value.showModal();
        } else if (!open && dialog.value.open) {
            dialog.value.close();
        }
    },
    { immediate: true },
);

function close() {
    emit('update:modelValue', false);
    emit('close');
}

let downOnBackdrop = false;

function onPointerDown(event) {
    downOnBackdrop = event.target === dialog.value;
}

function onBackdrop(event) {
    if (props.closeOnBackdrop && downOnBackdrop && event.target === dialog.value) {
        close();
    }
    downOnBackdrop = false;
}

onBeforeUnmount(() => dialog.value?.open && dialog.value.close());
</script>

<template>
    <Teleport to="body">
        <dialog
            ref="dialog"
            data-ui-vue
            class="ui-offcanvas ui-root"
            :class="{ 'is-start': side === 'start' }"
            :aria-labelledby="title ? titleId : undefined"
            :aria-label="title ? undefined : ariaLabel"
            @cancel.prevent="close"
            @pointerdown="onPointerDown"
            @click="onBackdrop"
        >
            <div class="ui-modal-head">
                <h3 v-if="title" :id="titleId" class="ui-modal-title">{{ title }}</h3>
                <slot name="head" />
                <UiClose @click="close" />
            </div>
            <div class="ui-modal-body"><slot /></div>
            <div v-if="$slots.foot" class="ui-modal-foot"><slot name="foot" :close="close" /></div>
        </dialog>
    </Teleport>
</template>
