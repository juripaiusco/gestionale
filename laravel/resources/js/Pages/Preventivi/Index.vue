<script setup>
import { computed } from 'vue';
import { Head } from '@inertiajs/vue3';
import PageHeader from '@/Components/Layout/PageHeader.vue';
import ResourceList from '@/Components/ResourceList.vue';
import FilterTabs from '@/Components/UI/FilterTabs.vue';

const props = defineProps({
    preventivi: { type: Object, required: true },
    filters: { type: Object, required: true },
    stati: { type: Object, required: true },
});

const euro = (n) => Number(n ?? 0).toLocaleString('it-IT', { style: 'currency', currency: 'EUR' });

const STATUS_VARIANT = {
    bozza: null,
    inviato: 'info',
    accettato: 'success',
    rifiutato: 'danger',
};

const COLUMNS = [
    { key: 'numero', label: 'Numero', sortable: true },
    { key: 'data', label: 'Data', sortable: true },
    { key: 'cliente', label: 'Cliente' },
    { key: 'oggetto', label: 'Oggetto' },
    { key: 'importo', label: 'Importo', sortable: true, align: 'right' },
    { key: 'stato', label: 'Stato', sortable: true },
];

const TABS = computed(() => [
    { id: '', label: 'Tutti' },
    ...Object.entries(props.stati).map(([id, label]) => ({ id, label })),
]);
</script>

<template>
    <div class="page-view">
        <Head title="Preventivi" />
        <PageHeader title="Preventivi" :crumbs="[{ label: 'Preventivi' }, { label: 'Lista', current: true }]" />
        <ResourceList
            route-name="preventivi"
            :rows="preventivi"
            :filters="filters"
            :columns="COLUMNS"
            create-label="Nuovo preventivo"
            search-placeholder="Cerca numero, cliente o oggetto…"
            icon="pencil"
            :noun="['preventivo', 'preventivi']"
            :row-label="(r) => r.numero"
        >
            <template #toolbar="{ reload }">
                <FilterTabs :model-value="filters.stato ?? ''" :tabs="TABS" @update:model-value="(v) => reload({ stato: v || null, page: undefined })" />
            </template>
            <template #cell-numero="{ row }"><UiBadge code>{{ row.numero }}</UiBadge></template>
            <template #cell-data="{ row }"><span class="ui-num ui-muted">{{ row.data }}</span></template>
            <template #cell-cliente="{ row }"><span class="is-strong">{{ row.cliente ?? '—' }}</span></template>
            <template #cell-importo="{ row }"><span class="ui-num">{{ euro(row.importo) }}</span></template>
            <template #cell-stato="{ row }">
                <UiBadge :variant="STATUS_VARIANT[row.stato] ?? null" dot>{{ stati[row.stato] ?? row.stato }}</UiBadge>
            </template>
        </ResourceList>
    </div>
</template>
