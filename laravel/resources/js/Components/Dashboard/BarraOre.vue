<script setup>
// Ore usate sul venduto, con il colore della soglia. tacca: segna il pareggio.
import { PAREGGIO, quota, tintaOre } from '@/lib/progetti';

defineProps({
    progetto: { type: Object, required: true },
    tacca: { type: Boolean, default: false },
});
</script>

<template>
    <div class="dash-ore" aria-hidden="true">
        <i :style="{ width: `${Math.min(100, quota(progetto) * 100)}%`, background: tintaOre(progetto) }" />
        <s v-if="tacca" :style="{ left: `${PAREGGIO * 100}%` }" />
    </div>
</template>
