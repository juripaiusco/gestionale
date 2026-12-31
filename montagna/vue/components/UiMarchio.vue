<script setup>
// Marchio piatto: una cima innevata e il nome in inchiostro pieno, versione piccola accanto.
// Nella sidebar compressa resta la sola cima. Con Inertia: <UiMarchio :as="Link" :href="route('dashboard')" name="Gestionale" version="0.1.0" />
defineProps({
    name: { type: String, required: true },
    version: { type: String, default: null },
    href: { type: String, default: undefined },
    as: { type: [String, Object], default: 'a' },
});

const ROCCIA = 'M1.5 26.5 10 14.5l3.4 2.9L21 2.5l7 11.7 3 2.3 5.5 10Z';
</script>

<template>
    <component :is="as" class="ui-marchio" :href="href">
        <svg viewBox="0 0 38 28" aria-hidden="true">
            <path class="ui-marchio-roccia" :d="ROCCIA" />
            <path class="ui-marchio-neve" d="m21 2.5 5.2 8.7-2.9-1.1-2.1 3.3-2.9-2.6-3.1 2.3Z" />
            <path class="ui-marchio-filo" :d="ROCCIA" />
        </svg>
        <span class="ui-marchio-testo ui-sidebar-label"><b>{{ name }}</b><small v-if="version">V.{{ version }}</small></span>
    </component>
</template>
