<script setup>
// Lista di tabella riusabile in Montagna: ricerca, ordinamento colonne,
// paginazione, riga cliccabile per modificare, eliminazione con conferma.
// Le celle si personalizzano con lo slot #cell-<chiave>.
import { computed, ref } from 'vue';
import { Link, router, usePage } from '@inertiajs/vue3';
import { waiting } from '@montagna/vue';
import Icon from '@/Components/Icon.vue';
import PageHeader from '@/Components/Layout/PageHeader.vue';
import ConfirmModal from '@/Components/ConfirmModal.vue';
import SearchInput from '@/Components/UI/SearchInput.vue';
import SortableTh from '@/Components/UI/SortableTh.vue';
import Pagination from '@/Components/UI/Pagination.vue';
import { useTableFilters } from '@/Composables/useTableFilters';

const props = defineProps({
    title: { type: String, required: true },
    routeName: { type: String, required: true },
    rows: { type: Object, required: true },
    filters: { type: Object, required: true },
    // [{ key, label, sortable?: true|'colonna', align?: 'left'|'right' }]
    columns: { type: Array, required: true },
    createLabel: { type: String, required: true },
    searchPlaceholder: { type: String, default: 'Cerca…' },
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
    if (deleting.value) {
        return;
    }
    deleteTarget.value = null;
}

function confirmDelete() {
    deleting.value = true;
    deleteError.value = null;
    router.delete(route(`${props.routeName}.destroy`, deleteTarget.value.id), {
        preserveScroll: true,
        onSuccess: () => {
            const err = usePage().props.errors?.delete;
            if (err) {
                deleteError.value = err;
            } else {
                deleteTarget.value = null;
            }
        },
        onError: (e) => {
            deleteError.value = e.delete ?? 'Eliminazione non riuscita. Riprova.';
        },
        onFinish: () => {
            deleting.value = false;
        },
    });
}
</script>

<template>
    <div>
        <PageHeader :title="title" />

        <section class="ui-card ui-card-surface pl-list" :aria-label="title">
            <div class="pl-toolbar">
                <UiButton :as="Link" :href="route(`${routeName}.create`)" variant="soft" size="sm">{{ createLabel }}</UiButton>
                <slot name="toolbar" :reload="reload" />
                <div class="pl-search">
                    <SearchInput v-model="search" :placeholder="searchPlaceholder" @clear="clearSearch" />
                </div>
            </div>

            <div class="ui-table-wrap" data-ui-wait-list :aria-busy="waiting === 'list' || undefined">
                <table class="ui-table ui-table-hover pl-tbl">
                    <thead>
                        <tr>
                            <template v-for="c in columns" :key="c.key">
                                <SortableTh
                                    v-if="c.sortable"
                                    :label="c.label"
                                    :column="c.sortable === true ? c.key : c.sortable"
                                    :sort="filters.sort"
                                    :dir="filters.dir"
                                    :align="c.align || 'left'"
                                    @sort="handleSort"
                                />
                                <th v-else scope="col" :class="c.align === 'right' && 'is-num'">{{ c.label }}</th>
                            </template>
                            <th scope="col" class="pl-col-actions"><span class="ui-sr-only">Azioni</span></th>
                        </tr>
                    </thead>
                    <tbody v-if="rows.data.length === 0">
                        <tr class="pl-empty-row">
                            <td :colspan="colSpan">
                                <UiEmpty
                                    title="Nulla da segnalare"
                                    :text="hasQuery ? `Nessun risultato per «${filters.search}»` : `Nessun ${noun[0]} trovato`"
                                >
                                    <UiButton v-if="hasQuery" variant="soft" size="sm" @click="clearSearch">Cancella filtro</UiButton>
                                </UiEmpty>
                            </td>
                        </tr>
                    </tbody>
                    <tbody v-else>
                        <tr
                            v-for="r in rows.data"
                            :key="r.id"
                            class="pl-row-click"
                            @click="router.get(route(`${routeName}.edit`, r.id))"
                        >
                            <td
                                v-for="c in columns"
                                :key="c.key"
                                :class="c.align === 'right' && 'is-num'"
                                :data-l="c.label"
                            >
                                <slot :name="`cell-${c.key}`" :row="r">{{ r[c.key] ?? '—' }}</slot>
                            </td>
                            <td class="pl-col-actions" data-l="">
                                <div class="pl-row-actions">
                                    <UiButton
                                        :as="Link"
                                        :href="route(`${routeName}.edit`, r.id)"
                                        variant="ghost"
                                        icon
                                        size="sm"
                                        title="Modifica"
                                        :aria-label="`Modifica ${rowLabel(r)}`"
                                        @click.stop
                                    >
                                        <Icon name="pencil" :size="15" />
                                    </UiButton>
                                    <UiButton
                                        variant="ghost"
                                        icon
                                        size="sm"
                                        class="pl-action-danger"
                                        title="Elimina"
                                        :aria-label="`Elimina ${rowLabel(r)}`"
                                        @click.stop="openDelete(r)"
                                    >
                                        <Icon name="trash" :size="15" />
                                    </UiButton>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <footer v-if="rows.data.length > 0" class="pl-list-foot">
                <span class="ui-small ui-muted ui-num">
                    {{ rows.total }} {{ rows.total === 1 ? noun[0] : noun[1] }}{{ hasQuery ? ' trovati' : '' }}
                </span>
                <Pagination v-if="rows.links && rows.links.length > 3" :links="rows.links" />
                <UiButton v-if="hasQuery" variant="link" size="sm" @click="clearSearch">Cancella filtro</UiButton>
            </footer>

            <ConfirmModal
                v-if="deleteTarget"
                :title="`Elimina ${noun[0]}`"
                confirm-label="Elimina"
                pending-label="Eliminazione…"
                danger
                :loading="deleting"
                :error="deleteError"
                @cancel="cancelDelete"
                @confirm="confirmDelete"
            >
                Sei sicuro di voler eliminare <b>{{ rowLabel(deleteTarget) }}</b>?
            </ConfirmModal>
        </section>
    </div>
</template>
