<script setup>
import { onMounted, ref, useId } from 'vue';

// Tooltip CSS su qualsiasi contenuto: <UiTooltip text="Fatturazione a fine pacchetto">…</UiTooltip>
// Il testo diventa la descrizione accessibile del primo elemento focusabile nello slot; Esc lo nasconde.
const props = defineProps({
    text: { type: String, required: true },
    position: { type: String, default: 'top' }, // top | bottom
});

const FOCUSABLE = 'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';
const id = `ui-tip-${useId()}`;
const root = ref(null);
const hidden = ref(false);

onMounted(() => {
    const target = root.value?.querySelector(FOCUSABLE);
    if (target) {
        target.setAttribute('aria-describedby', [target.getAttribute('aria-describedby'), id].filter(Boolean).join(' '));
    }
});

function onKey(e) {
    if (e.key === 'Escape' && !hidden.value) {
        e.preventDefault();
        e.stopPropagation();
        hidden.value = true;
    }
}
</script>

<template>
    <span
        ref="root"
        :data-ui-tip="props.text"
        :data-ui-tip-pos="position === 'bottom' ? 'bottom' : null"
        :data-ui-tip-hidden="hidden ? '' : null"
        style="display: inline-flex"
        @keydown="onKey"
        @mouseleave="hidden = false"
        @focusout="hidden = false"
    >
        <slot />
        <span :id="id" class="ui-sr-only">{{ props.text }}</span>
    </span>
</template>
