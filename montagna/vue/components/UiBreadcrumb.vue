<script setup>
// items: [{ label, href? }] — l'ultima voce è la pagina corrente.
// title: il percorso fa da titolo di pagina e la voce corrente è l'<h1>.
// scramble: decodifica le etichette in stile telemetria all'ingresso e al cambio di sezione.
import UiScramble from './UiScramble.vue';

defineProps({
    items: { type: Array, required: true },
    as: { type: [String, Object], default: 'a' },
    title: { type: Boolean, default: false },
    scramble: { type: Boolean, default: false },
    scrambleDuration: { type: Number, default: 480 },
    erasing: { type: Boolean, default: false },
});
</script>

<template>
    <nav aria-label="Percorso">
        <ol class="ui-breadcrumb" :class="{ 'ui-breadcrumb-title': title, 'is-erasing': erasing }">
            <li v-for="(item, i) in items" :key="i" :aria-current="i === items.length - 1 ? 'page' : undefined">
                <component :is="as" v-if="item.href && i < items.length - 1" :href="item.href">
                    <UiScramble v-if="scramble" :text="item.label" :duration="scrambleDuration" from-empty :erasing="erasing" />
                    <template v-else>{{ item.label }}</template>
                </component>
                <h1 v-else-if="title" class="ui-page-title">
                    <UiScramble v-if="scramble" :text="item.label" :duration="scrambleDuration" from-empty :erasing="erasing" />
                    <template v-else>{{ item.label }}</template>
                </h1>
                <UiScramble v-else-if="scramble" :text="item.label" :duration="scrambleDuration" from-empty :erasing="erasing" />
                <template v-else>{{ item.label }}</template>
            </li>
        </ol>
    </nav>
</template>
