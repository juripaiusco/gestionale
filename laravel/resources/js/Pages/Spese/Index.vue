<script setup>
import { computed } from 'vue';
import { Head, usePage } from '@inertiajs/vue3';
import AppLayout from '@/Layouts/AppLayout.vue';
import PageHeader from '@/Components/Layout/PageHeader.vue';
import ResourceList from '@/Components/ResourceList.vue';
import FilterTabs from '@/Components/UI/FilterTabs.vue';

const props = defineProps({
    spese: { type: Object, required: true },
    filters: { type: Object, required: true },
    stati: { type: Object, required: true },
});

const userName = computed(() => usePage().props.auth?.user?.name ?? '');
const euro = (n) => Number(n ?? 0).toLocaleString('it-IT', { style: 'currency', currency: 'EUR' });

const COLUMNS = [
    { key: 'fornitore', label: 'Fornitore', sortable: true },
    { key: 'descrizione', label: 'Descrizione' },
    { key: 'categoria', label: 'Categoria' },
    { key: 'importo', label: 'Importo', sortable: true },
    { key: 'scadenza', label: 'Scadenza', sortable: true },
    { key: 'pagata', label: 'Stato' },
];

const TABS = computed(() => [
    { id: '', label: 'Tutte' },
    ...Object.entries(props.stati).map(([id, label]) => ({ id, label })),
]);
</script>

<template>
    <Head title="Spese" />
    <AppLayout current="spese" :user="userName">
        <template #page-header>
            <PageHeader :crumbs="[{ label: 'Spese', current: true }]" />
        </template>
        <ResourceList route-name="spese" :rows="spese" :filters="filters" :columns="COLUMNS"
            create-label="Nuova spesa" search-placeholder="Cerca fornitore o descrizione…" icon="listBullet"
            :noun="['spesa', 'spese']" :row-label="(r) => r.fornitore">
            <template #toolbar="{ reload }">
                <FilterTabs :model-value="filters.stato ?? ''" :tabs="TABS" @update:model-value="(v) => reload({ stato: v || null, page: undefined })" />
            </template>
            <template #cell-fornitore="{ row }"><b>{{ row.fornitore }}</b></template>
            <template #cell-importo="{ row }">{{ euro(row.importo) }}</template>
            <template #cell-pagata="{ row }">{{ row.pagata ? 'Pagata' : 'Da pagare' }}</template>
        </ResourceList>
    </AppLayout>
</template>
