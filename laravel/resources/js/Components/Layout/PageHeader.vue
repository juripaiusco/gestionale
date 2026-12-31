<script setup>
// Testata di pagina: titolo e, a destra, l'azione principale. Nei form sopra il titolo c'è il percorso.
import { Link } from '@inertiajs/vue3';

defineProps({
    title: { type: String, required: true },
    // Sezione di partenza: { label, href }.
    section: { type: Object, default: null },
});
</script>

<template>
    <header class="pl-page-head">
        <nav v-if="section" aria-label="Percorso"><Link :href="section.href">{{ section.label }}</Link></nav>
        <h1 class="ui-page-title">{{ title }}</h1>
        <div v-if="$slots.actions" class="pl-page-head-actions">
            <slot name="actions" />
        </div>
    </header>
</template>
