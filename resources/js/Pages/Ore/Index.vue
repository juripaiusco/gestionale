<script setup>
import { computed } from 'vue';
import { Head, usePage } from '@inertiajs/vue3';
import AppLayout from '@/Layouts/AppLayout.vue';
import PageHeader from '@/Components/Layout/PageHeader.vue';
import ResourceList from '@/Components/ResourceList.vue';

defineProps({
    ore: { type: Object, required: true },
    filters: { type: Object, required: true },
});

const userName = computed(() => usePage().props.auth?.user?.name ?? '');
const fmt = (n) => Number(n ?? 0).toLocaleString('it-IT', { maximumFractionDigits: 2 });

const COLUMNS = [
    { key: 'data', label: 'Data', sortable: true },
    { key: 'contenitore', label: 'Contenitore' },
    { key: 'ore', label: 'Ore', sortable: true },
    { key: 'descrizione', label: 'Descrizione' },
];
</script>

<template>
    <Head title="Ore" />
    <AppLayout current="ore" :user="userName">
        <template #page-header>
            <PageHeader :crumbs="[{ label: 'Ore', current: true }]" />
        </template>
        <ResourceList route-name="ore" :rows="ore" :filters="filters" :columns="COLUMNS"
            create-label="Registra ore" search-placeholder="Cerca contenitore o descrizione…" icon="clock"
            :noun="['registrazione', 'registrazioni']" :row-label="(r) => `${r.contenitore} del ${r.data}`">
            <template #cell-ore="{ row }">{{ fmt(row.ore) }} h</template>
        </ResourceList>
    </AppLayout>
</template>
