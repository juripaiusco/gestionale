<script setup>
import { computed } from 'vue';
import { Head, usePage } from '@inertiajs/vue3';
import AppLayout from '@/Layouts/AppLayout.vue';
import PageHeader from '@/Components/Layout/PageHeader.vue';
import ResourceList from '@/Components/ResourceList.vue';

defineProps({
    clienti: { type: Object, required: true },
    filters: { type: Object, required: true },
});

const userName = computed(() => usePage().props.auth?.user?.name ?? '');

const euro = (n) => Number(n ?? 0).toLocaleString('it-IT', { style: 'currency', currency: 'EUR' });

const COLUMNS = [
    { key: 'nome', label: 'Nome', sortable: true },
    { key: 'codice', label: 'Codice', sortable: true },
    { key: 'email', label: 'Email' },
    { key: 'contenitori', label: 'Contenitori' },
    { key: 'utile', label: 'Utile/anno' },
    { key: 'createdAt', label: 'Creato', sortable: 'created' },
];
</script>

<template>
    <Head title="Clienti" />
    <AppLayout current="clienti" :user="userName">
        <template #page-header>
            <PageHeader :crumbs="[{ label: 'Clienti', current: true }]" />
        </template>
        <ResourceList route-name="clienti" :rows="clienti" :filters="filters" :columns="COLUMNS"
            create-label="Nuovo cliente" search-placeholder="Cerca nome, codice o email…" icon="contacts"
            :noun="['cliente', 'clienti']" :row-label="(r) => r.nome">
            <template #cell-nome="{ row }"><b>{{ row.nome }}</b></template>
            <template #cell-utile="{ row }"><span :class="{ muted: !row.utile }">{{ euro(row.utile) }}</span></template>
        </ResourceList>
    </AppLayout>
</template>
