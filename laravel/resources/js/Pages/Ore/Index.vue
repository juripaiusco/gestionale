<script setup>
import { Head } from '@inertiajs/vue3';
import PageHeader from '@/Components/Layout/PageHeader.vue';
import ResourceList from '@/Components/ResourceList.vue';

defineProps({
    ore: { type: Object, required: true },
    filters: { type: Object, required: true },
});

const fmt = (n) => Number(n ?? 0).toLocaleString('it-IT', { maximumFractionDigits: 2 });

const COLUMNS = [
    { key: 'data', label: 'Data', sortable: true },
    { key: 'contenitore', label: 'Contenitore' },
    { key: 'ore', label: 'Ore', sortable: true, align: 'right' },
    { key: 'descrizione', label: 'Descrizione' },
];
</script>

<template>
    <div class="page-view">
        <Head title="Ore" />
        <PageHeader title="Ore" :crumbs="[{ label: 'Ore' }, { label: 'Lista', current: true }]" />
        <ResourceList
            route-name="ore"
            :rows="ore"
            :filters="filters"
            :columns="COLUMNS"
            create-label="Registra ore"
            search-placeholder="Cerca contenitore o descrizione…"
            icon="clock"
            :noun="['registrazione', 'registrazioni']"
            :row-label="(r) => `${r.contenitore} del ${r.data}`"
        >
            <template #cell-data="{ row }"><span class="ui-num">{{ row.data }}</span></template>
            <template #cell-contenitore="{ row }"><UiBadge code>{{ row.contenitore }}</UiBadge></template>
            <template #cell-ore="{ row }"><span class="is-strong ui-num">{{ fmt(row.ore) }} h</span></template>
            <template #cell-descrizione="{ row }"><span class="ui-muted">{{ row.descrizione ?? '—' }}</span></template>
        </ResourceList>
    </div>
</template>
