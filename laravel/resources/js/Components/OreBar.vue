<script setup>
// Ore usate su ore vendute in stile Montagna (UiProgress + ui-num).
import { computed } from 'vue';

const props = defineProps({
    usate: { type: Number, default: 0 },
    vendute: { type: Number, default: null },
});

const pct = computed(() => (props.vendute ? Math.min(100, Math.round((props.usate / props.vendute) * 100)) : null));
const variant = computed(() => (pct.value === null ? null : pct.value >= 75 ? 'danger' : pct.value > 50 ? 'warning' : 'success'));
const fmt = (n) => Number(n ?? 0).toLocaleString('it-IT', { maximumFractionDigits: 2 });
</script>

<template>
    <div class="pl-ore">
        <span class="ui-num pl-ore-txt">
            {{ fmt(usate) }}<span v-if="vendute" class="ui-small ui-muted"> / {{ fmt(vendute) }}</span> h
        </span>
        <UiProgress
            v-if="pct !== null"
            class="pl-ore-prog"
            size="sm"
            :value="pct"
            :variant="variant"
            :aria-label="`Ore usate: ${pct}%`"
        />
    </div>
</template>
