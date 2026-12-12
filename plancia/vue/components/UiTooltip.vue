<script setup>
import { onBeforeUnmount, onMounted, ref, useId } from 'vue';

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
let activeTarget = null;
let hoveredOrFocused = false;

function onDocKey(e) {
    if (e.key === 'Escape' && hoveredOrFocused && !hidden.value) {
        e.preventDefault();
        e.stopPropagation();
        hidden.value = true;
    }
}

onMounted(() => {
    activeTarget = root.value?.querySelector(FOCUSABLE) ?? null;
    if (activeTarget) {
        activeTarget.setAttribute('aria-describedby', [activeTarget.getAttribute('aria-describedby'), id].filter(Boolean).join(' '));
    }
    document.addEventListener('keydown', onDocKey);
});

onBeforeUnmount(() => {
    document.removeEventListener('keydown', onDocKey);
    if (activeTarget) {
        const rest = (activeTarget.getAttribute('aria-describedby') || '').split(/\s+/).filter((v) => v && v !== id);
        if (rest.length) {
            activeTarget.setAttribute('aria-describedby', rest.join(' '));
        } else {
            activeTarget.removeAttribute('aria-describedby');
        }
    }
});
</script>

<template>
    <span
        ref="root"
        :data-ui-tip="props.text"
        :data-ui-tip-pos="position === 'bottom' ? 'bottom' : null"
        :data-ui-tip-hidden="hidden ? '' : null"
        style="display: inline-flex"
        @mouseenter="hoveredOrFocused = true"
        @focusin="hoveredOrFocused = true"
        @mouseleave="hoveredOrFocused = false; hidden = false"
        @focusout="hoveredOrFocused = false; hidden = false"
    >
        <slot />
        <span :id="id" class="ui-sr-only">{{ props.text }}</span>
    </span>
</template>
