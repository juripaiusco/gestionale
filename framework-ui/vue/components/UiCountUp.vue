<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';

// Numero che conta fino al valore quando entra in vista (formato italiano, cifre tabulari).
const props = defineProps({
    value: { type: Number, required: true },
    from: { type: Number, default: 0 },
    decimals: { type: Number, default: 0 },
    duration: { type: Number, default: 1500 },
    locale: { type: String, default: 'it-IT' },
});

const el = ref(null);
const shown = ref(props.value);
let raf = 0;
let observer = null;

function format(n) {
    return new Intl.NumberFormat(props.locale, {
        minimumFractionDigits: props.decimals,
        maximumFractionDigits: props.decimals,
        useGrouping: 'always',
    }).format(n);
}

function run(from = props.from) {
    cancelAnimationFrame(raf);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        shown.value = props.value;
        return;
    }
    const start = performance.now();
    const step = (now) => {
        const p = Math.min(1, (now - start) / props.duration);
        shown.value = from + (props.value - from) * (1 - Math.pow(1 - p, 4));
        if (p < 1) {
            raf = requestAnimationFrame(step);
        }
    };
    raf = requestAnimationFrame(step);
}

onMounted(() => {
    observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) {
            run();
            observer.disconnect();
        }
    }, { threshold: 0.3 });
    observer.observe(el.value);
});

watch(() => props.value, (_, old) => run(old));
onBeforeUnmount(() => {
    cancelAnimationFrame(raf);
    observer?.disconnect();
});
defineExpose({ run });
</script>

<template>
    <span ref="el" class="ui-num">{{ format(shown) }}</span>
</template>
