<script setup>
// items: [{ label, href? }] — l'ultima voce è la pagina corrente.
// scramble: decodifica le etichette in stile telemetria all'ingresso e al cambio di sezione.
import UiScramble from './UiScramble.vue';

defineProps({
    items: { type: Array, required: true },
    as: { type: [String, Object], default: 'a' },
    scramble: { type: Boolean, default: false },
    scrambleDuration: { type: Number, default: 480 },
    erasing: { type: Boolean, default: false },
});
</script>

<template>
    <nav aria-label="Percorso">
        <ol class="ui-breadcrumb" :class="{ 'is-erasing': erasing }">
            <li v-for="(item, i) in items" :key="i" :aria-current="i === items.length - 1 ? 'page' : undefined">
                <component :is="as" v-if="item.href && i < items.length - 1" :href="item.href">
                    <UiScramble v-if="scramble" :text="item.label" :duration="scrambleDuration" from-empty :erasing="erasing" />
                    <template v-else>{{ item.label }}</template>
                </component>
                <UiScramble v-else-if="scramble" :text="item.label" :duration="scrambleDuration" from-empty :erasing="erasing" />
                <template v-else>{{ item.label }}</template>
            </li>
        </ol>
    </nav>
</template>
