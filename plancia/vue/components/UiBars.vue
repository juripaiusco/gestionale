<script setup>
import { computed } from 'vue';

// Mini grafico a barre in rilievo (card Baseline).
// values: numeri 0..max; anomalies: indici da mostrare come traccia incassata.
const props = defineProps({
    values: { type: Array, required: true },
    max: { type: Number, default: null },
    height: { type: Number, default: 150 },
    baseline: { type: Boolean, default: true },
    anomalies: { type: Array, default: () => [] },
    barWidth: { type: Number, default: 27 },
});

const top = computed(() => {
    if (props.max !== null) {
        return props.max > 0 ? props.max : 1;
    }
    let m = 1;
    for (const v of props.values) {
        if (v > m) {
            m = v;
        }
    }
    return m;
});

const pct = (v) => `${Math.max(0, Math.min(100, (v / top.value) * 100))}%`;
</script>

<template>
    <div class="ui-bars" :class="{ 'has-baseline': baseline }" :style="{ height: `${height}px`, gap: `${Math.round(barWidth * 0.55)}px` }">
        <i
            v-for="(v, i) in values"
            :key="i"
            class="ui-bar"
            :class="{ 'is-track': anomalies.includes(i) }"
            :style="{ '--h': pct(v), width: `${barWidth}px` }"
        />
    </div>
</template>
