<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';

// Indicatore di caricamento pagina Montagna (.ui-drop-loader pulsante) guidato dagli eventi Inertia.
// Compare solo se la navigazione supera `delay` ms, così i cambi immediati restano puliti.
const props = defineProps({
    delay: { type: Number, default: 180 },
    label: { type: String, default: 'Caricamento in corso' },
});

const visible = ref(false);
let pending = 0;
let timer = null;

function onStart(e) {
    const visit = e.detail?.visit || {};
    if (visit.prefetch || visit.async) {
        return;
    }
    pending++;
    if (pending === 1 && !visible.value) {
        clearTimeout(timer);
        timer = setTimeout(() => {
            if (pending > 0) {
                visible.value = true;
            }
        }, props.delay);
    }
}

function onFinish(e) {
    const visit = e.detail?.visit || {};
    if (visit.prefetch || visit.async) {
        return;
    }
    pending = Math.max(0, pending - 1);
    if (pending === 0) {
        clearTimeout(timer);
        timer = null;
        visible.value = false;
    }
}

onMounted(() => {
    document.addEventListener('inertia:start', onStart);
    document.addEventListener('inertia:finish', onFinish);
});

onBeforeUnmount(() => {
    clearTimeout(timer);
    document.removeEventListener('inertia:start', onStart);
    document.removeEventListener('inertia:finish', onFinish);
});
</script>

<template>
    <Teleport to="body">
        <div
            class="ui-page-loader"
            :class="{ 'is-on': visible }"
            role="status"
            aria-live="polite"
            :aria-label="visible ? label : undefined"
        >
            <span class="ui-drop-loader" aria-hidden="true" />
        </div>
    </Teleport>
</template>
