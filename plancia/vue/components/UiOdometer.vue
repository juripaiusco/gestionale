<script setup>
import { computed } from 'vue';

// Contatore a rulli per i totali progressivi (ore del mese, numero fatture).
const props = defineProps({
    value: { type: Number, default: 0 },
    digits: { type: Number, default: 5 },
    label: { type: String, default: 'Totale' }, // nome letto dagli screen reader
});

const cells = computed(() => {
    const n = Math.round(props.value);
    const chars = String(Math.abs(n)).padStart(Math.max(1, props.digits), '0').split('');
    if (n < 0) {
        chars.unshift('−');
    }
    return chars;
});
const ariaMax = computed(() => 10 ** Math.max(1, props.digits) - 1);
const clamped = computed(() => Math.max(0, Math.min(ariaMax.value, props.value)));
const outOfScale = computed(() => props.value < 0 || props.value > ariaMax.value);
const realValueText = computed(() => Number(props.value).toLocaleString('it-IT', { maximumFractionDigits: 1 }));
</script>

<template>
    <div
        class="ui-odometer"
        role="meter"
        :aria-label="label"
        :aria-valuenow="clamped"
        :aria-valuetext="outOfScale ? realValueText : undefined"
        aria-valuemin="0"
        :aria-valuemax="ariaMax"
    >
        <span v-for="(cifra, i) in cells" :key="i">{{ cifra }}</span>
    </div>
</template>
