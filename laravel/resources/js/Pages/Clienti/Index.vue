<script setup>
import { Head } from '@inertiajs/vue3';
import PageHeader from '@/Components/Layout/PageHeader.vue';
import ResourceList from '@/Components/ResourceList.vue';

defineProps({
    clienti: { type: Object, required: true },
    filters: { type: Object, required: true },
});

const euro = (n) => Number(n ?? 0).toLocaleString('it-IT', { style: 'currency', currency: 'EUR' });

const COLUMNS = [
    { key: 'nome', label: 'Nome', sortable: true },
    { key: 'codice', label: 'Codice', sortable: true },
    { key: 'email', label: 'Email' },
    { key: 'contenitori', label: 'Contenitori', align: 'right' },
    { key: 'utile', label: 'Utile/anno', align: 'right' },
    { key: 'createdAt', label: 'Creato', sortable: 'created', align: 'right' },
];
</script>

<template>
    <div class="page-view">
        <Head title="Clienti" />
        <PageHeader title="Clienti" :crumbs="[{ label: 'Clienti' }, { label: 'Lista', current: true }]" />
        <ResourceList
            route-name="clienti"
            :rows="clienti"
            :filters="filters"
            :columns="COLUMNS"
            create-label="Nuovo cliente"
            search-placeholder="Cerca nome, codice o email…"
            icon="contacts"
            :noun="['cliente', 'clienti']"
            :row-label="(r) => r.nome"
        >
            <template #cell-nome="{ row }"><span class="is-strong">{{ row.nome }}</span></template>
            <template #cell-codice="{ row }"><UiBadge code>{{ row.codice }}</UiBadge></template>
            <template #cell-email="{ row }"><span class="ui-muted">{{ row.email ?? '—' }}</span></template>
            <template #cell-contenitori="{ row }"><span class="ui-num">{{ row.contenitori }}</span></template>
            <template #cell-utile="{ row }"><span class="ui-num" :class="{ 'ui-muted': !row.utile }">{{ euro(row.utile) }}</span></template>
            <template #cell-createdAt="{ row }"><span class="ui-num ui-muted">{{ row.createdAt }}</span></template>
        </ResourceList>
    </div>
</template>
