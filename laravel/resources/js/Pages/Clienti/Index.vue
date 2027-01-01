<script setup>
import { Head } from '@inertiajs/vue3';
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
    { key: 'createdAt', label: 'Creato', sortable: 'created', align: 'right' },
    { key: 'contenitori', label: 'Contenitori', align: 'right' },
    { key: 'utile', label: 'Utile/anno', align: 'right' },
];
</script>

<template>
    <div class="page-view">
        <Head title="Clienti" />
        <ResourceList
            title="Clienti"
            route-name="clienti"
            :rows="clienti"
            :filters="filters"
            :columns="COLUMNS"
            create-label="Nuovo cliente"
            search-placeholder="Cerca nome, codice o email…"
            :noun="['cliente', 'clienti']"
            :row-label="(r) => r.nome"
        >
            <template #cell-nome="{ row }"><span class="is-strong">{{ row.nome }}</span></template>
            <template #cell-codice="{ row }"><UiBadge code>{{ row.codice }}</UiBadge></template>
            <template #cell-email="{ row }">
                <!-- se lo spazio è poco va a capo prima della chiocciola -->
                <span v-if="row.email" class="ui-muted pl-cell-email">{{ row.email.split('@')[0] }}<wbr>@{{ row.email.split('@')[1] }}</span>
                <span v-else class="ui-muted">—</span>
            </template>
            <template #cell-contenitori="{ row }"><span class="ui-num">{{ row.contenitori }}</span></template>
            <template #cell-utile="{ row }"><span class="ui-num" :class="row.utile ? 'is-strong' : 'ui-muted'">{{ euro(row.utile) }}</span></template>
            <template #cell-createdAt="{ row }"><span class="ui-num ui-muted">{{ row.createdAt }}</span></template>
        </ResourceList>
    </div>
</template>
