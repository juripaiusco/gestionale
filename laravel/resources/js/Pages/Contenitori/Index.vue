<script setup>
import { computed } from 'vue';
import { Head, usePage } from '@inertiajs/vue3';
import AppLayout from '@/Layouts/AppLayout.vue';
import PageHeader from '@/Components/Layout/PageHeader.vue';
import ResourceList from '@/Components/ResourceList.vue';
import FilterTabs from '@/Components/UI/FilterTabs.vue';
import OreBar from '@/Components/OreBar.vue';

const props = defineProps({
    contenitori: { type: Object, required: true },
    filters: { type: Object, required: true },
    stati: { type: Object, required: true },
});

const userName = computed(() => usePage().props.auth?.user?.name ?? '');

const COLUMNS = [
    { key: 'codice', label: 'Codice', sortable: true },
    { key: 'cliente', label: 'Cliente' },
    { key: 'tipo', label: 'Tipo', sortable: true },
    { key: 'stato', label: 'Stato', sortable: true },
    { key: 'ore', label: 'Ore' },
    { key: 'inizio', label: 'Inizio', sortable: true },
];

const TABS = computed(() => [
    { id: '', label: 'Tutti' },
    ...Object.entries(props.stati).map(([id, label]) => ({ id, label })),
]);
</script>

<template>
    <Head title="Contenitori" />
    <AppLayout current="contenitori" :user="userName">
        <template #page-header>
            <PageHeader :crumbs="[{ label: 'Contenitori', current: true }]" />
        </template>
        <ResourceList route-name="contenitori" :rows="contenitori" :filters="filters" :columns="COLUMNS"
            create-label="Nuovo contenitore" search-placeholder="Cerca codice, cliente o descrizione…" icon="bookmark"
            :noun="['contenitore', 'contenitori']" :row-label="(r) => r.codice">
            <template #toolbar="{ reload }">
                <FilterTabs :model-value="filters.stato ?? ''" :tabs="TABS" @update:model-value="(v) => reload({ stato: v || null, page: undefined })" />
            </template>
            <template #cell-codice="{ row }"><b>{{ row.codice }}</b></template>
            <template #cell-stato="{ row }">{{ stati[row.stato] ?? row.stato }}</template>
            <template #cell-ore="{ row }"><OreBar :usate="row.oreUsate" :vendute="row.oreVendute" /></template>
        </ResourceList>
    </AppLayout>
</template>
