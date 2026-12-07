<script setup>
// Ore usate su ore vendute; oltre l'80% la barra diventa rossa (avviso per
// fatturare o rinnovare il pacchetto, vedi wiki progetti-ore).
import { computed } from 'vue';

const props = defineProps({
    usate: { type: Number, default: 0 },
    vendute: { type: Number, default: null },
});

const pct = computed(() => (props.vendute ? Math.min(100, Math.round((props.usate / props.vendute) * 100)) : null));
const fmt = (n) => Number(n ?? 0).toLocaleString('it-IT', { maximumFractionDigits: 2 });
</script>

<template>
    <div style="display: flex; align-items: center; gap: 10px">
        <span style="white-space: nowrap">{{ fmt(usate) }}<template v-if="vendute"> / {{ fmt(vendute) }}</template> h</span>
        <div v-if="pct !== null" class="ore-bar" :class="{ 'is-warn': pct >= 80 }" :title="`${pct}%`">
            <span :style="{ width: pct + '%' }"></span>
        </div>
    </div>
</template>
