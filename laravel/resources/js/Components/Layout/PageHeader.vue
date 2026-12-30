<script setup>
// Testata pagina Montagna: titolo pulito (il percorso breadcrumb vive nella topbar globale).
import { computed } from 'vue';

const props = defineProps({
    title: { type: String, default: null },
    // Fallback per compatibilità: se title manca usa l'ultima voce di crumbs.
    crumbs: { type: Array, default: () => [] },
    // Testata fissa in alto durante lo scroll (form con Annulla/Salva).
    sticky: { type: Boolean, default: false },
});

const heading = computed(() => props.title || props.crumbs[props.crumbs.length - 1]?.label || '');
</script>

<template>
    <header class="pl-page-head" :class="{ 'is-sticky': sticky }">
        <h1 class="ui-h2">{{ heading }}</h1>
        <div v-if="$slots.actions" class="pl-page-head-actions">
            <slot name="actions" />
        </div>
    </header>
</template>
