<script setup>
import { computed } from 'vue';
import { Head, usePage } from '@inertiajs/vue3';
import AppLayout from '@/Layouts/AppLayout.vue';
import PageHeader from '@/Components/Layout/PageHeader.vue';
import ResourceList from '@/Components/ResourceList.vue';
import FilterTabs from '@/Components/UI/FilterTabs.vue';

const props = defineProps({
    preventivi: { type: Object, required: true },
    filters: { type: Object, required: true },
    stati: { type: Object, required: true },
});

const userName = computed(() => usePage().props.auth?.user?.name ?? '');
const euro = (n) => Number(n ?? 0).toLocaleString('it-IT', { style: 'currency', currency: 'EUR' });

const COLUMNS = [
    { key: 'numero', label: 'Numero', sortable: true },
    { key: 'data', label: 'Data', sortable: true },
    { key: 'cliente', label: 'Cliente' },
    { key: 'oggetto', label: 'Oggetto' },
    { key: 'importo', label: 'Importo', sortable: true },
    { key: 'stato', label: 'Stato', sortable: true },
];

const TABS = computed(() => [
    { id: '', label: 'Tutti' },
    ...Object.entries(props.stati).map(([id, label]) => ({ id, label })),
]);
</script>

<template>
    <Head title="Preventivi" />
    <AppLayout current="preventivi" :user="userName">
        <template #page-header>
            <PageHeader :crumbs="[{ label: 'Preventivi', current: true }]" />
        </template>
        <ResourceList route-name="preventivi" :rows="preventivi" :filters="filters" :columns="COLUMNS"
            create-label="Nuovo preventivo" search-placeholder="Cerca numero, cliente o oggetto…" icon="pencil"
            :noun="['preventivo', 'preventivi']" :row-label="(r) => r.numero">
            <template #toolbar="{ reload }">
                <FilterTabs :model-value="filters.stato ?? ''" :tabs="TABS" @update:model-value="(v) => reload({ stato: v || null, page: undefined })" />
            </template>
            <template #cell-numero="{ row }"><b>{{ row.numero }}</b></template>
            <template #cell-importo="{ row }">{{ euro(row.importo) }}</template>
            <template #cell-stato="{ row }">{{ stati[row.stato] ?? row.stato }}</template>
        </ResourceList>
    </AppLayout>
</template>
