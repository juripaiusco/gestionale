<script setup>
import { computed } from 'vue';
import { Head } from '@inertiajs/vue3';
import PageHeader from '@/Components/Layout/PageHeader.vue';
import ResourceList from '@/Components/ResourceList.vue';
import FilterTabs from '@/Components/UI/FilterTabs.vue';
import OreBar from '@/Components/OreBar.vue';

const props = defineProps({
    contenitori: { type: Object, required: true },
    filters: { type: Object, required: true },
    stati: { type: Object, required: true },
});

const COLUMNS = [
    { key: 'codice', label: 'Codice', sortable: true },
    { key: 'cliente', label: 'Cliente' },
    { key: 'tipo', label: 'Tipo', sortable: true },
    { key: 'stato', label: 'Stato', sortable: true },
    { key: 'ore', label: 'Ore' },
    { key: 'inizio', label: 'Inizio', sortable: true, align: 'right' },
];

const TABS = computed(() => [
    { id: '', label: 'Tutti' },
    ...Object.entries(props.stati).map(([id, label]) => ({ id, label })),
]);
</script>

<template>
    <div class="page-view">
        <Head title="Contenitori" />
        <PageHeader title="Contenitori" :crumbs="[{ label: 'Contenitori' }, { label: 'Lista', current: true }]" />
        <ResourceList
            route-name="contenitori"
            :rows="contenitori"
            :filters="filters"
            :columns="COLUMNS"
            create-label="Nuovo contenitore"
            search-placeholder="Cerca codice, cliente o descrizione…"
            icon="bookmark"
            :noun="['contenitore', 'contenitori']"
            :row-label="(r) => r.codice"
        >
            <template #toolbar="{ reload }">
                <FilterTabs :model-value="filters.stato ?? ''" :tabs="TABS" @update:model-value="(v) => reload({ stato: v || null, page: undefined })" />
            </template>
            <template #cell-codice="{ row }"><UiBadge code>{{ row.codice }}</UiBadge></template>
            <template #cell-cliente="{ row }"><span class="is-strong">{{ row.cliente ?? '—' }}</span></template>
            <template #cell-stato="{ row }">
                <UiBadge :variant="row.stato === 'aperto' ? 'success' : null" dot>{{ stati[row.stato] ?? row.stato }}</UiBadge>
            </template>
            <template #cell-ore="{ row }"><OreBar :usate="row.oreUsate" :vendute="row.oreVendute" /></template>
            <template #cell-inizio="{ row }"><span class="ui-num ui-muted">{{ row.inizio ?? '—' }}</span></template>
        </ResourceList>
    </div>
</template>
