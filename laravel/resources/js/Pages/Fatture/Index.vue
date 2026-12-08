<script setup>
import { computed } from 'vue';
import { Head, usePage } from '@inertiajs/vue3';
import AppLayout from '@/Layouts/AppLayout.vue';
import PageHeader from '@/Components/Layout/PageHeader.vue';
import ResourceList from '@/Components/ResourceList.vue';
import FilterTabs from '@/Components/UI/FilterTabs.vue';

const props = defineProps({
    fatture: { type: Object, required: true },
    filters: { type: Object, required: true },
    stati: { type: Object, required: true },
});

const userName = computed(() => usePage().props.auth?.user?.name ?? '');
const euro = (n) => Number(n ?? 0).toLocaleString('it-IT', { style: 'currency', currency: 'EUR' });

const COLUMNS = [
    { key: 'numero', label: 'Numero', sortable: true },
    { key: 'data', label: 'Data', sortable: true },
    { key: 'cliente', label: 'Cliente' },
    { key: 'importo', label: 'Imponibile', sortable: true },
    { key: 'totale', label: 'Totale' },
    { key: 'scadenza', label: 'Scadenza', sortable: true },
    { key: 'stato', label: 'Stato' },
];

const TABS = computed(() => [
    { id: '', label: 'Tutte' },
    ...Object.entries(props.stati).map(([id, label]) => ({ id, label })),
]);
</script>

<template>
    <Head title="Fatture" />
    <AppLayout current="fatture" :user="userName">
        <template #page-header>
            <PageHeader :crumbs="[{ label: 'Fatture', current: true }]" />
        </template>
        <ResourceList route-name="fatture" :rows="fatture" :filters="filters" :columns="COLUMNS"
            create-label="Nuova fattura" search-placeholder="Cerca numero o cliente…" icon="send"
            :noun="['fattura', 'fatture']" :row-label="(r) => r.numero">
            <template #toolbar="{ reload }">
                <FilterTabs :model-value="filters.stato ?? ''" :tabs="TABS" @update:model-value="(v) => reload({ stato: v || null, page: undefined })" />
            </template>
            <template #cell-numero="{ row }"><b>{{ row.numero }}</b></template>
            <template #cell-importo="{ row }">{{ euro(row.importo) }}</template>
            <template #cell-totale="{ row }">{{ euro(row.totale) }}</template>
            <template #cell-scadenza="{ row }">{{ row.scadenza ?? '—' }}</template>
            <template #cell-stato="{ row }">
                {{ stati[row.stato] ?? row.stato }}<span v-if="row.giorniRitardo" class="muted"> · {{ row.giorniRitardo }} gg</span>
            </template>
        </ResourceList>
    </AppLayout>
</template>
