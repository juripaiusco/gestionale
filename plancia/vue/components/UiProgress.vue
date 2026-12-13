<script setup>
import { computed } from 'vue';

// Barra di avanzamento. variant: success | warning | danger | info | ink
const props = defineProps({
    value: { type: Number, default: 0 },
    max: { type: Number, default: 100 },
    variant: { type: String, default: null },
    size: { type: String, default: null }, // sm
    hatch: { type: Boolean, default: false },
    ticks: { type: Boolean, default: false },
    live: { type: Boolean, default: false },
    ariaLabel: { type: String, default: null },
});

const percent = computed(() => (props.max > 0 ? Math.max(0, Math.min(100, (props.value / props.max) * 100)) : 0));
</script>

<template>
    <div
        class="ui-progress"
        :class="[
            variant && `is-${variant}`,
            size && `ui-progress-${size}`,
            hatch && 'ui-progress-hatch',
            ticks && 'ui-progress-ticks',
            live && 'is-live',
        ]"
        :style="{ '--v': `${percent}%` }"
        role="progressbar"
        :aria-valuenow="value"
        aria-valuemin="0"
        :aria-valuemax="max"
        :aria-label="ariaLabel"
    >
        <div class="ui-progress-bar" />
    </div>
</template>
