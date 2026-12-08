<script setup>
import { computed } from 'vue';
import { Head, usePage } from '@inertiajs/vue3';
import AppLayout from '@/Layouts/AppLayout.vue';
import PageHeader from '@/Components/Layout/PageHeader.vue';
import ResourceList from '@/Components/ResourceList.vue';
import FilterTabs from '@/Components/UI/FilterTabs.vue';

const props = defineProps({
    scadenze: { type: Object, required: true },
    filters: { type: Object, required: true },
    stati: { type: Object, required: true },
});

const userName = computed(() => usePage().props.auth?.user?.name ?? '');
const euro = (n) => Number(n ?? 0).toLocaleString('it-IT', { style: 'currency', currency: 'EUR' });

const COLUMNS = [
    { key: 'nome', label: 'Scadenza', sortable: true },
    { key: 'cliente', label: 'Cliente' },
    { key: 'rinnovo', label: 'Rinnovo' },
    { key: 'scadenza', label: 'Data', sortable: true },
    { key: 'importo', label: 'Importo' },
    { key: 'utile', label: 'Utile/anno' },
];

const TABS = computed(() => [
    { id: '', label: 'Tutte' },
    ...Object.entries(props.stati).map(([id, label]) => ({ id, label })),
]);
</script>

<template>
    <Head title="Scadenze" />
    <AppLayout current="scadenze" :user="userName">
        <template #page-header>
            <PageHeader :crumbs="[{ label: 'Scadenze', current: true }]" />
        </template>
        <ResourceList route-name="scadenze" :rows="scadenze" :filters="filters" :columns="COLUMNS"
            create-label="Nuova scadenza" search-placeholder="Cerca scadenza, cliente o riferimento…" icon="calendar"
            :noun="['scadenza', 'scadenze']" :row-label="(r) => r.nome">
            <template #toolbar="{ reload }">
                <FilterTabs :model-value="filters.stato ?? ''" :tabs="TABS" @update:model-value="(v) => reload({ stato: v || null, page: undefined })" />
            </template>
            <template #cell-nome="{ row }"><b>{{ row.nome }}</b><span v-if="!row.attivo" class="muted"> (disattiva)</span></template>
            <template #cell-rinnovo="{ row }">{{ row.rinnovo }}<span v-if="row.autorinnovo" class="muted"> · auto</span></template>
            <template #cell-scadenza="{ row }">
                {{ row.scadenza }}<span v-if="row.attivo && row.giorni < 0" class="muted"> · scaduta</span><span v-else-if="row.attivo && row.giorni <= 30" class="muted"> · tra {{ row.giorni }} gg</span>
            </template>
            <template #cell-importo="{ row }">{{ euro(row.importo) }}<span v-if="row.rinnovo === 'Mensile'" class="muted"> /mese</span></template>
            <template #cell-utile="{ row }">{{ euro(row.utile) }}</template>
        </ResourceList>
    </AppLayout>
</template>
