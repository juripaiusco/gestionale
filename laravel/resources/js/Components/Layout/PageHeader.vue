<script setup>
// Testata pagina Plancia: il breadcrumb sostituisce il titolo del modulo (es. Contenitori / Lista).
import { Link } from '@inertiajs/vue3';

defineProps({
    // [{ label: 'Contenitori', href: route('contenitori') }, { label: 'Modifica', current: true }]
    crumbs: { type: Array, required: true },
});
</script>

<template>
    <header class="pl-page-head">
        <nav aria-label="Percorso">
            <ol class="ui-breadcrumb ui-breadcrumb-title">
                <li v-for="(c, i) in crumbs" :key="i">
                    <h1 v-if="c.current" aria-current="page">{{ c.label }}</h1>
                    <Link v-else-if="c.href" :href="c.href">{{ c.label }}</Link>
                    <span v-else>{{ c.label }}</span>
                </li>
            </ol>
        </nav>
        <div v-if="$slots.actions" class="pl-page-head-actions">
            <slot name="actions" />
        </div>
    </header>
</template>
