<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { observeWakeLine } from './useMotion.js';

// Sparkline: traccia minima di una serie (ore, incassi…) che si disegna quando entra in vista.
// Colore da `color` (es. var(--ui-success)); `base` disegna una riga tratteggiata di riferimento (obiettivo, budget).
const props = defineProps({
    values: { type: Array, required: true },
    area: { type: Boolean, default: true },
    base: { type: Number, default: null },
    color: { type: String, default: null },
    height: { type: String, default: '36px' },
});

const W = 100;
const H = 30;
const P = 2;
const el = ref(null);
const shown = ref(false);
let stop = null;

const geo = computed(() => {
    const v = props.values.map(Number).filter(Number.isFinite);
    if (v.length < 2) {
        return null;
    }
    const all = props.base == null ? v : [...v, props.base];
    const lo = Math.min(...all);
    const span = Math.max(...all) - lo || 1;
    const y = (n) => (P + (H - 2 * P) * (1 - (n - lo) / span)).toFixed(2);
    const pts = v.map((n, i) => `${((i / (v.length - 1)) * W).toFixed(2)},${y(n)}`);
    const [lx, ly] = pts[pts.length - 1].split(',');
    return { pts: pts.join(' '), lx, ly, by: props.base == null ? null : y(props.base) };
});

onMounted(() => {
    stop = observeWakeLine(el.value, () => {
        shown.value = true;
    }, 0.2);
});
onBeforeUnmount(() => stop?.());
</script>

<template>
    <svg
        ref="el"
        class="ui-spark"
        :class="{ 'is-in': shown }"
        :style="{ '--h': height, ...(color ? { '--c': color } : {}) }"
        :viewBox="`0 0 ${W} ${H}`"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
    >
        <template v-if="geo">
            <line v-if="geo.by !== null" class="ui-spark-base" x1="0" :x2="W" :y1="geo.by" :y2="geo.by" />
            <polygon v-if="area" class="ui-spark-area" :points="`0,${H} ${geo.pts} ${W},${H}`" />
            <polyline class="ui-spark-line" :points="geo.pts" />
            <line class="ui-spark-dot" :x1="geo.lx" :y1="geo.ly" :x2="geo.lx" :y2="geo.ly" />
        </template>
    </svg>
</template>
