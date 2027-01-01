<script setup>
import { computed } from 'vue';
import { Head } from '@inertiajs/vue3';
import ResourceList from '@/Components/ResourceList.vue';
import FilterTabs from '@/Components/UI/FilterTabs.vue';

const props = defineProps({
    fatture: { type: Object, required: true },
    filters: { type: Object, required: true },
    stati: { type: Object, required: true },
});

const euro = (n) => Number(n ?? 0).toLocaleString('it-IT', { style: 'currency', currency: 'EUR' });

const STATUS_VARIANT = {
    pagata: 'success',
    da_incassare: 'info',
    in_scadenza: 'warning',
    scaduta: 'danger',
    bozza: 'warning',
};

const COLUMNS = [
    { key: 'numero', label: 'Numero', sortable: true },
    { key: 'cliente', label: 'Cliente' },
    { key: 'data', label: 'Data', sortable: true },
    { key: 'scadenza', label: 'Scadenza', sortable: true, align: 'right' },
    { key: 'stato', label: 'Stato' },
    { key: 'importo', label: 'Imponibile', sortable: true, align: 'right' },
];

const TABS = computed(() => [
    { id: '', label: 'Tutte' },
    ...Object.entries(props.stati).map(([id, label]) => ({ id, label })),
]);
</script>

<template>
    <div class="page-view">
        <Head title="Fatture" />
        <ResourceList
            title="Fatture"
            route-name="fatture"
            :rows="fatture"
            :filters="filters"
            :columns="COLUMNS"
            create-label="Nuova fattura"
            search-placeholder="Cerca numero o cliente…"
            :noun="['fattura', 'fatture']"
            :row-label="(r) => r.numero"
        >
            <template #toolbar="{ reload }">
                <FilterTabs :model-value="filters.stato ?? ''" :tabs="TABS" @update:model-value="(v) => reload({ stato: v || null, page: undefined })" />
            </template>
            <template #cell-numero="{ row }"><UiBadge code>{{ row.numero }}</UiBadge></template>
            <template #cell-data="{ row }"><span class="ui-num ui-muted">{{ row.data }}</span></template>
            <template #cell-cliente="{ row }"><span class="is-strong">{{ row.cliente ?? '—' }}</span></template>
            <template #cell-importo="{ row }">
                <span class="is-strong ui-num">{{ euro(row.importo) }}</span>
                <!-- il totale è la cifra che arriva col bonifico -->
                <span class="ui-small ui-muted ui-num pl-cell-sotto">totale {{ euro(row.totale) }}</span>
            </template>
            <template #cell-scadenza="{ row }"><span class="ui-num ui-muted">{{ row.scadenza ?? '—' }}</span></template>
            <template #cell-stato="{ row }">
                <UiBadge :variant="STATUS_VARIANT[row.stato] ?? null" dot :square="Boolean(row.giorniRitardo)">
                    {{ stati[row.stato] ?? row.stato }}{{ row.giorniRitardo ? ` · ${row.giorniRitardo} gg` : '' }}
                </UiBadge>
            </template>
        </ResourceList>
    </div>
</template>
