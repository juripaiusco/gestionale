<script setup>
import { computed } from 'vue';
import { Head } from '@inertiajs/vue3';
import PageHeader from '@/Components/Layout/PageHeader.vue';
import ResourceList from '@/Components/ResourceList.vue';
import FilterTabs from '@/Components/UI/FilterTabs.vue';

const props = defineProps({
    scadenze: { type: Object, required: true },
    filters: { type: Object, required: true },
    stati: { type: Object, required: true },
});

const euro = (n) => Number(n ?? 0).toLocaleString('it-IT', { style: 'currency', currency: 'EUR' });

const COLUMNS = [
    { key: 'nome', label: 'Scadenza', sortable: true },
    { key: 'cliente', label: 'Cliente' },
    { key: 'rinnovo', label: 'Rinnovo' },
    { key: 'scadenza', label: 'Data', sortable: true, align: 'right' },
    { key: 'importo', label: 'Importo', align: 'right' },
    { key: 'utile', label: 'Utile/anno', align: 'right' },
];

const TABS = computed(() => [
    { id: '', label: 'Tutte' },
    ...Object.entries(props.stati).map(([id, label]) => ({ id, label })),
]);
</script>

<template>
    <div class="page-view">
        <Head title="Scadenze" />
        <PageHeader title="Scadenze" :crumbs="[{ label: 'Scadenze' }, { label: 'Lista', current: true }]" />
        <ResourceList
            route-name="scadenze"
            :rows="scadenze"
            :filters="filters"
            :columns="COLUMNS"
            create-label="Nuova scadenza"
            search-placeholder="Cerca scadenza, cliente o riferimento…"
            icon="calendar"
            :noun="['scadenza', 'scadenze']"
            :row-label="(r) => r.nome"
        >
            <template #toolbar="{ reload }">
                <FilterTabs :model-value="filters.stato ?? ''" :tabs="TABS" @update:model-value="(v) => reload({ stato: v || null, page: undefined })" />
            </template>
            <template #cell-nome="{ row }">
                <span class="is-strong">{{ row.nome }}</span>
                <UiBadge v-if="!row.attivo" class="pl-cell-gap">Disattiva</UiBadge>
            </template>
            <template #cell-rinnovo="{ row }">
                {{ row.rinnovo }}<span v-if="row.autorinnovo" class="ui-small ui-muted"> · auto</span>
            </template>
            <template #cell-scadenza="{ row }">
                <span class="ui-num">{{ row.scadenza }}</span>
                <UiBadge v-if="row.attivo && row.giorni < 0" variant="danger" dot square class="pl-cell-gap">scaduta</UiBadge>
                <UiBadge v-else-if="row.attivo && row.giorni <= 30" variant="warning" dot class="pl-cell-gap">tra {{ row.giorni }} gg</UiBadge>
            </template>
            <template #cell-importo="{ row }">
                <span class="ui-num">{{ euro(row.importo) }}</span><span v-if="row.rinnovo === 'Mensile'" class="ui-small ui-muted"> /mese</span>
            </template>
            <template #cell-utile="{ row }"><span class="is-strong ui-num">{{ euro(row.utile) }}</span></template>
        </ResourceList>
    </div>
</template>
