<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import '../../js/effects.js';

// Superficie d'acqua WebGL2: mode "ripple" (increspatura in prospettiva) o "liquid".
// cx/cy = posizione del centro (0..1), scale = dimensione degli anelli.
// Il componente va messo in un contenitore posizionato: riempie il genitore.
const props = defineProps({
    mode: { type: String, default: 'ripple' },
    cx: { type: Number, default: 0.5 },
    cy: { type: Number, default: 0.5 },
    scale: { type: Number, default: 1 },
});

const canvas = ref(null);
const water = ref(null);

onMounted(() => {
    water.value = window.FrameworkUI?.water(canvas.value, { ...props }) ?? null;
});

// libera contesto WebGL e osservatori quando il componente sparisce
onBeforeUnmount(() => water.value?.destroy?.());

defineExpose({ drop: () => water.value?.drop() });
</script>

<template>
    <canvas ref="canvas" class="ui-water" style="position: absolute; inset: 0" aria-hidden="true" />
</template>
