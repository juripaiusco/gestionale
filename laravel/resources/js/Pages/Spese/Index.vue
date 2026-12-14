<script setup>
import { computed } from 'vue';
import { Head } from '@inertiajs/vue3';
import PageHeader from '@/Components/Layout/PageHeader.vue';
import ResourceList from '@/Components/ResourceList.vue';
import FilterTabs from '@/Components/UI/FilterTabs.vue';

const props = defineProps({
    spese: { type: Object, required: true },
    filters: { type: Object, required: true },
    stati: { type: Object, required: true },
});

const euro = (n) => Number(n ?? 0).toLocaleString('it-IT', { style: 'currency', currency: 'EUR' });

const COLUMNS = [
    { key: 'fornitore', label: 'Fornitore', sortable: true },
    { key: 'descrizione', label: 'Descrizione' },
    { key: 'categoria', label: 'Categoria' },
    { key: 'importo', label: 'Importo', sortable: true, align: 'right' },
    { key: 'scadenza', label: 'Scadenza', sortable: true, align: 'right' },
    { key: 'pagata', label: 'Stato' },
];

const TABS = computed(() => [
    { id: '', label: 'Tutte' },
    ...Object.entries(props.stati).map(([id, label]) => ({ id, label })),
]);
</script>

<template>
    <div class="page-view">
        <Head title="Spese" />
        <PageHeader title="Spese" :crumbs="[{ label: 'Spese' }, { label: 'Lista', current: true }]" />
        <ResourceList
            route-name="spese"
            :rows="spese"
            :filters="filters"
            :columns="COLUMNS"
            create-label="Nuova spesa"
            search-placeholder="Cerca fornitore o descrizione…"
            icon="listBullet"
            :noun="['spesa', 'spese']"
            :row-label="(r) => r.fornitore"
        >
            <template #toolbar="{ reload }">
                <FilterTabs :model-value="filters.stato ?? ''" :tabs="TABS" @update:model-value="(v) => reload({ stato: v || null, page: undefined })" />
            </template>
            <template #cell-fornitore="{ row }"><span class="is-strong">{{ row.fornitore }}</span></template>
            <template #cell-descrizione="{ row }"><span class="ui-muted">{{ row.descrizione ?? '—' }}</span></template>
            <template #cell-categoria="{ row }"><UiBadge>{{ row.categoria }}</UiBadge></template>
            <template #cell-importo="{ row }"><span class="is-strong ui-num">{{ euro(row.importo) }}</span></template>
            <template #cell-scadenza="{ row }"><span class="ui-num ui-muted">{{ row.scadenza ?? '—' }}</span></template>
            <template #cell-pagata="{ row }">
                <UiBadge :variant="row.pagata ? 'success' : 'warning'" dot>{{ row.pagata ? 'Pagata' : 'Da pagare' }}</UiBadge>
            </template>
        </ResourceList>
    </div>
</template>
