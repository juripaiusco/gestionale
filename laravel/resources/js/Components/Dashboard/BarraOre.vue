<script setup>
// Ore usate sul venduto, con il colore della soglia.
import { quota, tintaOre } from '@/lib/progetti';

defineProps({ progetto: { type: Object, required: true } });
</script>

<template>
    <div class="dash-ore" aria-hidden="true">
        <i :style="{ width: `${Math.min(100, quota(progetto) * 100)}%`, background: tintaOre(progetto) }" />
    </div>
</template>
