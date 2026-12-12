<script setup>
import UiCountUp from './UiCountUp.vue';

// Quadrante ad anelli (il "6 min" della landing), in CSS.
defineProps({
    value: { type: Number, required: true },
    unit: { type: String, default: '' },
    label: { type: String, default: '' },
    size: { type: Number, default: 320 },
    alive: { type: Boolean, default: true },
});
</script>

<template>
    <div class="ui-dial" :class="{ 'is-alive': alive }" :style="{ '--size': `${size}px` }">
        <i /><i />
        <div class="ui-dial-value">
            <b><UiCountUp :value="value" /><small v-if="unit">{{ unit }}</small></b>
            <span v-if="label" class="ui-label">{{ label }}</span>
        </div>
    </div>
</template>
