<script setup>
import UiCountUp from './UiCountUp.vue';

// Righe statistiche come nella landing: indice incassato, numero grande, descrizione.
// items: [{ value, suffix?, decimals?, from?, accent?, text }]
defineProps({ items: { type: Array, required: true } });
</script>

<template>
    <ul class="ui-stats">
        <li v-for="(item, i) in items" :key="i" class="ui-stat-row">
            <span class="ui-dish ui-dish-md">{{ i + 1 }}</span>
            <span class="ui-stat-value" :class="{ 'is-accent': item.accent }">
                <UiCountUp :value="item.value" :from="item.from ?? 0" :decimals="item.decimals ?? 0" /><small v-if="item.suffix">{{ item.suffix }}</small>
            </span>
            <p>{{ item.text }}</p>
        </li>
    </ul>
</template>
