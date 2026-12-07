<script setup>
// Lista di tabella riusabile (stile FaPer3): ricerca, ordinamento colonne,
// paginazione, riga cliccabile per modificare, eliminazione con conferma.
// Le celle si personalizzano con lo slot #cell-<chiave>.
import { computed, ref } from 'vue';
import { router, usePage } from '@inertiajs/vue3';
import Icon from '@/Components/Icon.vue';
import ConfirmModal from '@/Components/ConfirmModal.vue';
import SearchInput from '@/Components/UI/SearchInput.vue';
import SortableTh from '@/Components/UI/SortableTh.vue';
import Pagination from '@/Components/UI/Pagination.vue';
import { useTableFilters } from '@/Composables/useTableFilters';

const props = defineProps({
    routeName: { type: String, required: true },
    rows: { type: Object, required: true },
    filters: { type: Object, required: true },
    // [{ key, label, sortable?: true|'colonna', width? }]
    columns: { type: Array, required: true },
    createLabel: { type: String, required: true },
    searchPlaceholder: { type: String, default: 'Cerca…' },
    icon: { type: String, default: 'search' },
    noun: { type: Array, required: true }, // ['cliente', 'clienti']
    rowLabel: { type: Function, required: true },
});

const { search, reload, handleSort, clearSearch } = useTableFilters({
    routeName: props.routeName,
    filters: () => props.filters,
});

defineExpose({ reload });

const hasQuery = computed(() => Boolean(props.filters.search));
const colSpan = computed(() => props.columns.length + 1);

const deleteTarget = ref(null);
const deleting = ref(false);
const deleteError = ref(null);

function openDelete(row) {
    deleteTarget.value = row;
    deleteError.value = null;
}

function cancelDelete() {
    if (deleting.value) return;
    deleteTarget.value = null;
}

function confirmDelete() {
    deleting.value = true;
    deleteError.value = null;
    router.delete(route(`${props.routeName}.destroy`, deleteTarget.value.id), {
        preserveScroll: true,
        onSuccess: () => {
            const err = usePage().props.errors?.delete;
            if (err) deleteError.value = err;
            else deleteTarget.value = null;
        },
        onError: (e) => { deleteError.value = e.delete ?? 'Eliminazione non riuscita. Riprova.'; },
        onFinish: () => { deleting.value = false; },
    });
}
</script>

<template>
    <div class="list-toolbar">
        <a :href="route(`${routeName}.create`)" class="btn btn-dark">
            <Icon name="plus" :size="17" />{{ createLabel }}
        </a>
        <SearchInput v-model="search" :placeholder="searchPlaceholder" @clear="clearSearch" />
        <slot name="toolbar" :reload="reload" />
    </div>

    <div class="card table-wrap">
        <table class="table table--responsive-cards">
            <thead>
                <tr>
                    <template v-for="c in columns" :key="c.key">
                        <SortableTh v-if="c.sortable" :label="c.label" :column="c.sortable === true ? c.key : c.sortable"
                            :sort="filters.sort" :dir="filters.dir" @sort="handleSort" />
                        <th v-else>{{ c.label }}</th>
                    </template>
                    <th style="width: 90px"></th>
                </tr>
            </thead>
            <tbody v-if="rows.data.length === 0">
                <tr>
                    <td :colspan="colSpan" class="table-empty">
                        <Icon :name="icon" :size="32" class="table-empty__icon" />
                        <div class="table-empty__text">
                            <template v-if="hasQuery">Nessun risultato per «{{ filters.search }}»</template>
                            <template v-else>Nessun {{ noun[0] }} trovato</template>
                        </div>
                    </td>
                </tr>
            </tbody>
            <tbody v-else>
                <tr v-for="r in rows.data" :key="r.id" class="tr-clickable" @click="router.get(route(`${routeName}.edit`, r.id))">
                    <td v-for="c in columns" :key="c.key" :data-label="c.label">
                        <slot :name="`cell-${c.key}`" :row="r">{{ r[c.key] ?? '—' }}</slot>
                    </td>
                    <td data-label="">
                        <div class="row-actions">
                            <a :href="route(`${routeName}.edit`, r.id)" class="icon-btn icon-btn--ghost" title="Modifica" :aria-label="`Modifica ${rowLabel(r)}`" @click.stop>
                                <Icon name="pencil" :size="15" />
                            </a>
                            <button class="icon-btn icon-btn--ghost icon-btn--danger" title="Elimina" :aria-label="`Elimina ${rowLabel(r)}`" @click.stop="openDelete(r)">
                                <Icon name="trash" :size="15" />
                            </button>
                        </div>
                    </td>
                </tr>
            </tbody>
        </table>

        <div v-if="rows.data.length > 0" class="list-footer">
            <span class="list-footer__info">{{ rows.total }} {{ rows.total === 1 ? noun[0] : noun[1] }}{{ hasQuery ? ' trovati' : '' }}</span>
            <Pagination :links="rows.links" />
            <button v-if="hasQuery" class="list-footer__clear" @click="clearSearch">Cancella filtro</button>
        </div>
    </div>

    <ConfirmModal v-if="deleteTarget" :title="`Elimina ${noun[0]}`" confirm-label="Elimina" pending-label="Eliminazione…"
        danger :loading="deleting" :error="deleteError" @cancel="cancelDelete" @confirm="confirmDelete">
        Sei sicuro di voler eliminare <b>{{ rowLabel(deleteTarget) }}</b>?
    </ConfirmModal>
</template>
