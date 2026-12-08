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
    stati: { type: Object, required: true },
});

const userName = computed(() => usePage().props.auth?.user?.name ?? '');
const euro = (n) => Number(n ?? 0).toLocaleString('it-IT', { style: 'currency', currency: 'EUR' });

const COLUMNS = [
    { key: 'nome', label: 'Servizio', sortable: true },
    { key: 'cliente', label: 'Cliente' },
    { key: 'tipo', label: 'Tipo', sortable: true },
    { key: 'rinnovo', label: 'Rinnovo' },
    { key: 'scadenza', label: 'Scadenza', sortable: true },
    { key: 'utile', label: 'Utile' },
];

const TABS = computed(() => [
    { id: '', label: 'Tutti' },
    ...Object.entries(props.stati).map(([id, label]) => ({ id, label })),
]);
</script>

<template>
    <Head title="Scadenze servizi" />
    <AppLayout current="servizi" :user="userName">
        <template #page-header>
            <PageHeader :crumbs="[{ label: 'Scadenze servizi', current: true }]" />
        </template>
        <ResourceList route-name="servizi" :rows="servizi" :filters="filters" :columns="COLUMNS"
            create-label="Nuovo servizio" search-placeholder="Cerca servizio, cliente o fornitore…" icon="calendar"
            :noun="['servizio', 'servizi']" :row-label="(r) => r.nome">
            <template #toolbar="{ reload }">
                <FilterTabs :model-value="filters.stato ?? ''" :tabs="TABS" @update:model-value="(v) => reload({ stato: v || null, page: undefined })" />
            </template>
            <template #cell-nome="{ row }"><b>{{ row.nome }}</b><span v-if="!row.attivo" class="muted"> (disattivo)</span></template>
            <template #cell-cliente="{ row }">{{ row.cliente ?? 'Interno' }}</template>
            <template #cell-scadenza="{ row }">
                {{ row.scadenza }}<span v-if="row.attivo && row.giorni < 0" class="muted"> · scaduto</span><span v-else-if="row.attivo && row.giorni <= 30" class="muted"> · tra {{ row.giorni }} gg</span>
            </template>
            <template #cell-utile="{ row }">{{ euro(row.utile) }}</template>
        </ResourceList>
    </AppLayout>
</template>
