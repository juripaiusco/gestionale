<script setup>
// Testata pagina Plancia con breadcrumb e titolo coerente con la Dashboard.
import { computed } from 'vue';
import { Link } from '@inertiajs/vue3';

const props = defineProps({
    // [{ label: 'Clienti', href: route('clienti') }, { label: 'Nuovo', current: true }]
    crumbs: { type: Array, required: true },
});

const title = computed(() => {
    const current = props.crumbs.find((c) => c.current);
    return current?.label ?? props.crumbs[props.crumbs.length - 1]?.label ?? '';
});
</script>

<template>
    <header class="pl-page-head">
        <div class="pl-page-head-main">
            <nav v-if="crumbs.length > 1" aria-label="Percorso">
                <ol class="ui-breadcrumb">
                    <li v-for="(c, i) in crumbs" :key="i">
                        <span v-if="c.current" aria-current="page">{{ c.label }}</span>
                        <Link v-else-if="c.href" :href="c.href">{{ c.label }}</Link>
                        <span v-else>{{ c.label }}</span>
                    </li>
                </ol>
            </nav>
            <h1 class="ui-h2">{{ title }}</h1>
        </div>
        <div v-if="$slots.actions" class="pl-page-head-actions">
            <slot name="actions" />
        </div>
    </header>
</template>
