<script setup>
import { computed } from 'vue';
import { Head, usePage } from '@inertiajs/vue3';
import AppLayout from '@/Layouts/AppLayout.vue';
import PageHeader from '@/Components/Layout/PageHeader.vue';
import ResourceList from '@/Components/ResourceList.vue';
import FilterTabs from '@/Components/UI/FilterTabs.vue';

const props = defineProps({
    servizi: { type: Object, required: true },
    filters: { type: Object, required: true },
    tipi: { type: Object, required: true },
});

const userName = computed(() => usePage().props.auth?.user?.name ?? '');
const euro = (n) => Number(n ?? 0).toLocaleString('it-IT', { style: 'currency', currency: 'EUR' });

const COLUMNS = [
    { key: 'nome', label: 'Servizio', sortable: true },
    { key: 'tipo', label: 'Tipo', sortable: true },
    { key: 'fornitore', label: 'Fornitore' },
    { key: 'costo', label: 'Costo/anno', sortable: true },
    { key: 'prezzo', label: 'Listino', sortable: true },
    { key: 'utilizzi', label: 'Usato in' },
    { key: 'utileAnnuo', label: 'Utile/anno' },
];

const TABS = computed(() => [
    { id: '', label: 'Tutti' },
    ...Object.entries(props.tipi).map(([id, label]) => ({ id, label })),
]);
</script>

<template>
    <Head title="Servizi" />
    <AppLayout current="servizi" :user="userName">
        <template #page-header>
            <PageHeader :crumbs="[{ label: 'Servizi', current: true }]" />
        </template>
        <ResourceList route-name="servizi" :rows="servizi" :filters="filters" :columns="COLUMNS"
            create-label="Nuovo servizio" search-placeholder="Cerca servizio o fornitore…" icon="listNumbered"
            :noun="['servizio', 'servizi']" :row-label="(r) => r.nome">
            <template #toolbar="{ reload }">
                <FilterTabs :model-value="filters.tipo ?? ''" :tabs="TABS" @update:model-value="(v) => reload({ tipo: v || null, page: undefined })" />
            </template>
            <template #cell-nome="{ row }"><b>{{ row.nome }}</b></template>
            <template #cell-fornitore="{ row }">{{ row.fornitore ?? '—' }}</template>
            <template #cell-costo="{ row }">
                {{ euro(row.costo) }}<span v-if="row.costoMensile" class="muted"> · mensile</span><span v-if="row.costoCondiviso" class="muted"> · condiviso</span>
            </template>
            <template #cell-prezzo="{ row }">{{ euro(row.prezzo) }}</template>
            <template #cell-utilizzi="{ row }">{{ row.utilizzi }} {{ row.utilizzi === 1 ? 'scadenza' : 'scadenze' }}</template>
            <template #cell-utileAnnuo="{ row }">
                <span :title="`Ricavi ${euro(row.ricavoAnnuo)} − costi ${euro(row.costoAnnuo)}`">{{ euro(row.utileAnnuo) }}</span>
            </template>
        </ResourceList>
    </AppLayout>
</template>
