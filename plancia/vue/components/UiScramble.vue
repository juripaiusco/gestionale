<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { observeWakeLine } from './useMotion.js';

// Testo che si "decodifica" come una telemetria quando entra in vista (codici, stati, numeri di pratica).
const props = defineProps({
    text: { type: String, required: true },
    duration: { type: Number, default: 900 },
});

const GLYPHS = '0123456789ABCDEFHKLMNPRSTXZ#/+-';
const el = ref(null);
const chars = ref([...props.text].map((c) => ({ c, scr: false })));
let raf = 0;
let stop = null;
let seen = false;

function run() {
    cancelAnimationFrame(raf);
    const text = [...props.text];
    if (typeof window === 'undefined' || matchMedia('(prefers-reduced-motion: reduce)').matches) {
        chars.value = text.map((c) => ({ c, scr: false }));
        return;
    }
    const start = performance.now();
    const step = (now) => {
        const p = Math.min(1, Math.max(0, (now - start) / props.duration));
        const fixed = Math.floor((1 - Math.pow(1 - p, 4)) * text.length);
        chars.value = text.map((c, i) => (i < fixed || /\s/.test(c))
            ? { c, scr: false }
            : { c: GLYPHS[Math.floor(Math.random() * GLYPHS.length)], scr: true });
        if (p < 1) {
            raf = requestAnimationFrame(step);
        }
    };
    raf = requestAnimationFrame(step);
}

onMounted(() => {
    stop = observeWakeLine(el.value, () => {
        seen = true;
        run();
    }, 0.2, { syncWake: true });
});
watch(() => props.text, (t) => {
    if (seen) {
        run();
    } else {
        chars.value = [...t].map((c) => ({ c, scr: false }));
    }
});
onBeforeUnmount(() => {
    cancelAnimationFrame(raf);
    stop?.();
});
defineExpose({ run });
</script>

<template>
    <span ref="el" class="ui-scramble" :aria-label="text"><span aria-hidden="true"><template v-for="(ch, i) in chars" :key="i"><span v-if="ch.scr" class="ui-scr">{{ ch.c }}</span><template v-else>{{ ch.c }}</template></template></span></span>
</template>
