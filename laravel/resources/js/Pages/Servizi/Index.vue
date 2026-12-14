<script setup>
import { computed } from 'vue';
import { Head } from '@inertiajs/vue3';
import PageHeader from '@/Components/Layout/PageHeader.vue';
import ResourceList from '@/Components/ResourceList.vue';
import FilterTabs from '@/Components/UI/FilterTabs.vue';

const props = defineProps({
    servizi: { type: Object, required: true },
    filters: { type: Object, required: true },
    tipi: { type: Object, required: true },
});

const euro = (n) => Number(n ?? 0).toLocaleString('it-IT', { style: 'currency', currency: 'EUR' });

const COLUMNS = [
    { key: 'nome', label: 'Servizio', sortable: true },
    { key: 'tipo', label: 'Tipo', sortable: true },
    { key: 'fornitore', label: 'Fornitore' },
    { key: 'costo', label: 'Costo/anno', sortable: true, align: 'right' },
    { key: 'prezzo', label: 'Listino', sortable: true, align: 'right' },
    { key: 'utilizzi', label: 'Usato in', align: 'right' },
    { key: 'utileAnnuo', label: 'Utile/anno', align: 'right' },
];

const TABS = computed(() => [
    { id: '', label: 'Tutti' },
    ...Object.entries(props.tipi).map(([id, label]) => ({ id, label })),
]);
</script>

<template>
    <div class="page-view">
        <Head title="Servizi" />
        <PageHeader title="Servizi" :crumbs="[{ label: 'Servizi' }, { label: 'Lista', current: true }]" />
        <ResourceList
            route-name="servizi"
            :rows="servizi"
            :filters="filters"
            :columns="COLUMNS"
            create-label="Nuovo servizio"
            search-placeholder="Cerca servizio o fornitore…"
            icon="listNumbered"
            :noun="['servizio', 'servizi']"
            :row-label="(r) => r.nome"
        >
            <template #toolbar="{ reload }">
                <FilterTabs :model-value="filters.tipo ?? ''" :tabs="TABS" @update:model-value="(v) => reload({ tipo: v || null, page: undefined })" />
            </template>
            <template #cell-nome="{ row }"><span class="is-strong">{{ row.nome }}</span></template>
            <template #cell-tipo="{ row }"><UiBadge>{{ row.tipo }}</UiBadge></template>
            <template #cell-fornitore="{ row }"><span class="ui-muted">{{ row.fornitore ?? '—' }}</span></template>
            <template #cell-costo="{ row }">
                <span class="ui-num">{{ euro(row.costo) }}</span>
                <span v-if="row.costoMensile" class="ui-small ui-muted"> · mensile</span>
                <span v-if="row.costoCondiviso" class="ui-small ui-muted"> · condiviso</span>
            </template>
            <template #cell-prezzo="{ row }"><span class="ui-num">{{ euro(row.prezzo) }}</span></template>
            <template #cell-utilizzi="{ row }"><span class="ui-num ui-muted">{{ row.utilizzi }} {{ row.utilizzi === 1 ? 'scadenza' : 'scadenze' }}</span></template>
            <template #cell-utileAnnuo="{ row }">
                <span class="is-strong ui-num" :title="`Ricavi ${euro(row.ricavoAnnuo)} − costi ${euro(row.costoAnnuo)}`">{{ euro(row.utileAnnuo) }}</span>
            </template>
        </ResourceList>
    </div>
</template>
