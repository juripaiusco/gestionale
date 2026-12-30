<script setup>
import UiCountUp from './UiCountUp.vue';

// Indicatore: etichetta, numero (con conteggio), variazione. trend: up | down | null
defineProps({
    label: { type: String, required: true },
    value: { type: Number, required: true },
    decimals: { type: Number, default: 0 },
    prefix: { type: String, default: '' },
    suffix: { type: String, default: '' },
    delta: { type: String, default: null },
    trend: { type: String, default: null },
    scale: { type: Boolean, default: false },
});
</script>

<template>
    <div class="ui-kpi">
        <span class="ui-label">{{ label }}</span>
        <span class="ui-stat-value ui-stat-value-sm">{{ prefix }}<UiCountUp :value="value" :decimals="decimals" /><small v-if="suffix">{{ suffix }}</small></span>
        <span v-if="delta" class="ui-kpi-delta" :class="trend && `is-${trend}`">{{ trend === 'up' ? '↑' : trend === 'down' ? '↓' : '' }} {{ delta }}</span>
        <div v-if="scale" class="ui-kpi-scale" aria-hidden="true" />
    </div>
</template>
