<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { waitLoader, waitManaged } from './useMotion.js';

// Indicatore di caricamento pagina Montagna (.ui-drop-loader pulsante) guidato dagli eventi Inertia.
// Compare solo se la navigazione supera `delay` ms, così i cambi immediati restano puliti.
// Con withInertiaSleep({ waitMs }) segue quell'attesa (contenuto a filo, poi indicatore) e `delay` non conta.
const props = defineProps({
    delay: { type: Number, default: 180 },
    label: { type: String, default: 'Caricamento in corso' },
});

const late = ref(false);
const managed = waitManaged();
const visible = computed(() => (managed ? waitLoader.value : late.value));
let pending = 0;
let timer = null;

function onStart(e) {
    const visit = e.detail?.visit || {};
    if (visit.prefetch || visit.async) {
        return;
    }
    pending++;
    if (pending === 1 && !late.value) {
        clearTimeout(timer);
        timer = setTimeout(() => {
            if (pending > 0) {
                late.value = true;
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
        late.value = false;
    }
}

onMounted(() => {
    if (managed) {
        return;
    }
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
