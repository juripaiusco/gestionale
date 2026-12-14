<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { observeWakeLine } from './useMotion.js';

// Testo che si "decodifica" come una telemetria quando entra in vista (codici, stati, numeri di pratica).
// fromEmpty: parte vuoto e si forma carattere per carattere; erasing: si ritira a vuoto al cambio sezione.
const props = defineProps({
    text: { type: String, required: true },
    duration: { type: Number, default: 900 },
    fromEmpty: { type: Boolean, default: false },
    erasing: { type: Boolean, default: false },
});

const GLYPHS = '0123456789ABCDEFHKLMNPRSTXZ#/+-';
const reduced = () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = ref(null);
const chars = ref(props.fromEmpty && !reduced() ? [] : [...props.text].map((c) => ({ c, scr: false })));
let raf = 0;
let stop = null;
let seen = false;

function run() {
    cancelAnimationFrame(raf);
    const text = [...props.text];
    if (typeof window === 'undefined' || reduced()) {
        chars.value = text.map((c) => ({ c, scr: false }));
        return;
    }
    const start = performance.now();
    const step = (now) => {
        const p = Math.min(1, Math.max(0, (now - start) / props.duration));
        if (props.fromEmpty) {
            const eased = 1 - Math.pow(1 - p, 3);
            const len = p >= 1 ? text.length : Math.min(text.length, Math.ceil(eased * text.length));
            const fixed = p >= 1 ? text.length : Math.max(0, len - 3);
            const out = [];
            for (let i = 0; i < len; i++) {
                const c = text[i];
                out.push(i < fixed || /\s/.test(c)
                    ? { c, scr: false }
                    : { c: GLYPHS[Math.floor(Math.random() * GLYPHS.length)], scr: true });
            }
            chars.value = out;
        } else {
            const fixed = Math.floor((1 - Math.pow(1 - p, 4)) * text.length);
            chars.value = text.map((c, i) => (i < fixed || /\s/.test(c))
                ? { c, scr: false }
                : { c: GLYPHS[Math.floor(Math.random() * GLYPHS.length)], scr: true });
        }
        if (p < 1) {
            raf = requestAnimationFrame(step);
        }
    };
    raf = requestAnimationFrame(step);
}

function erase() {
    cancelAnimationFrame(raf);
    const current = chars.value.length ? chars.value.map((ch) => ch.c) : [...props.text];
    if (typeof window === 'undefined' || reduced() || !current.length) {
        chars.value = [];
        return;
    }
    const dur = Math.min(220, Math.max(140, props.duration * 0.4));
    const start = performance.now();
    const step = (now) => {
        const p = Math.min(1, Math.max(0, (now - start) / dur));
        const len = p >= 1 ? 0 : Math.max(0, Math.floor((1 - Math.pow(p, 2)) * current.length));
        const fixed = Math.max(0, len - 2);
        const out = [];
        for (let i = 0; i < len; i++) {
            const c = current[i];
            out.push(i < fixed || /\s/.test(c)
                ? { c, scr: false }
                : { c: GLYPHS[Math.floor(Math.random() * GLYPHS.length)], scr: true });
        }
        chars.value = out;
        if (p < 1) {
            raf = requestAnimationFrame(step);
        }
    };
    raf = requestAnimationFrame(step);
}

onMounted(() => {
    stop = observeWakeLine(el.value, () => {
        seen = true;
        if (!props.erasing) {
            run();
        }
    }, 0.2, { syncWake: true });
});
watch(() => props.erasing, (isErasing, wasErasing) => {
    if (isErasing) {
        erase();
    } else if (wasErasing && seen) {
        chars.value = props.fromEmpty && !reduced() ? [] : chars.value;
        run();
    }
});
watch(() => props.text, (t) => {
    if (props.erasing) {
        return;
    }
    if (seen) {
        if (props.fromEmpty && !reduced()) {
            chars.value = [];
        }
        run();
    } else {
        chars.value = props.fromEmpty && !reduced() ? [] : [...t].map((c) => ({ c, scr: false }));
    }
});
onBeforeUnmount(() => {
    cancelAnimationFrame(raf);
    stop?.();
});
defineExpose({ run, erase });
</script>

<template>
    <span ref="el" class="ui-scramble" :aria-label="text"><span aria-hidden="true"><template v-for="(ch, i) in chars" :key="i"><span v-if="ch.scr" class="ui-scr">{{ ch.c }}</span><template v-else>{{ ch.c }}</template></template></span></span>
</template>
