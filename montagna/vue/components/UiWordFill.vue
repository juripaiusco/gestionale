<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';

// Paragrafo grande le cui parole si colorano mentre scorri. dim = quante parole iniziali restano grigie.
const props = defineProps({
    text: { type: String, required: true },
    dim: { type: Number, default: 0 },
    as: { type: [String, Object], default: 'p' },
});

const el = ref(null);
const lit = ref(0);
const words = computed(() => {
    const s = props.text.trim();
    return s ? s.split(/\s+/) : [];
});

let raf = 0;
let io = null;
let listening = false;

// lo scroll si ascolta solo mentre il paragrafo è a schermo
function listen(on) {
    if (on === listening) {
        return;
    }
    listening = on;
    if (on) {
        window.addEventListener('scroll', queue, { passive: true });
    } else {
        window.removeEventListener('scroll', queue);
    }
}

function update() {
    raf = 0;
    if (!el.value) {
        return;
    }
    const r = el.value.getBoundingClientRect();
    const vh = window.innerHeight;
    const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
    lit.value = Math.round(p * words.value.length * 1.08);
}

// un solo calcolo per frame mentre si scorre
function queue() {
    if (!raf) {
        raf = requestAnimationFrame(update);
    }
}

onMounted(() => {
    update();
    if (!('IntersectionObserver' in window)) {
        listen(true);
        return;
    }
    io = new IntersectionObserver(([e]) => {
        listen(e.isIntersecting);
        queue(); // anche all'uscita: resta col riempimento finale corretto
    }, { rootMargin: '25% 0px' });
    io.observe(el.value);
});
onBeforeUnmount(() => {
    io?.disconnect();
    listen(false);
    cancelAnimationFrame(raf);
});
</script>

<template>
    <component :is="as" ref="el" class="ui-big" data-ui-wordfill-vue>
        <template v-for="(w, i) in words" :key="i"><span class="ui-w" :class="{ 'is-dim': i < dim, 'is-on': i < lit }">{{ w }}</span>{{ ' ' }}</template>
    </component>
</template>
