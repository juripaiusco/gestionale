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

const top = computed(() => props.max ?? Math.max(...props.values, 1));
</script>

<template>
    <div class="ui-bars" :class="{ 'has-baseline': baseline }" :style="{ height: `${height}px`, gap: `${Math.round(barWidth * 0.55)}px` }">
        <i
            v-for="(v, i) in values"
            :key="i"
            class="ui-bar"
            :class="{ 'is-track': anomalies.includes(i) }"
            :style="{ '--h': `${(v / top) * 100}%`, width: `${barWidth}px` }"
        />
    </div>
</template>
