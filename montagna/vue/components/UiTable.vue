<script setup>
import { computed, getCurrentInstance } from 'vue';

// Tabella dati. columns: [{ key, label, num?, sortable?, strong? }].
// Ordinamento controllato: v-model:sort="{ key: 'ore', dir: 'asc' }" (il server ordina).
// Celle personalizzate: <template #cell-stato="{ row }">…</template>
// Con @row-click le righe diventano raggiungibili da tastiera (Tab, Invio, Spazio).
const props = defineProps({
    columns: { type: Array, required: true },
    rows: { type: Array, default: () => [] },
    rowKey: { type: String, default: 'id' },
    sort: { type: Object, default: null },
    hover: { type: Boolean, default: true },
    size: { type: String, default: null }, // sm
    inset: { type: Boolean, default: false },
    selected: { type: [String, Number, null], default: null },
    empty: { type: String, default: 'Nessun risultato.' },
});

const emit = defineEmits(['update:sort', 'row-click']);
const instance = getCurrentInstance();
const clickable = computed(() => Boolean(instance?.vnode.props?.onRowClick));

function onRowClick(e, row) {
    if (e.target.closest('a, button, input, select, textarea, label, [role="button"], [role="menuitem"]')) {
        return;
    }
    emit('row-click', row);
}

function onRowKey(e, row) {
    if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        emit('row-click', row);
    }
}

function toggleSort(col) {
    const dir = props.sort?.key === col.key && props.sort.dir === 'asc' ? 'desc' : 'asc';
    emit('update:sort', { key: col.key, dir });
}

function sortClass(col) {
    return props.sort?.key === col.key ? `is-${props.sort.dir}` : '';
}
</script>

<template>
    <div class="ui-table-wrap" :class="{ 'ui-table-inset': inset }">
        <table class="ui-table" :class="{ 'ui-table-hover': hover, 'ui-table-sm': size === 'sm' }">
            <thead>
                <tr>
                    <th v-for="col in columns" :key="col.key" :class="{ 'is-num': col.num }" :aria-sort="sort?.key === col.key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined">
                        <button v-if="col.sortable" type="button" class="ui-sort" :class="sortClass(col)" @click="toggleSort(col)">{{ col.label }}</button>
                        <template v-else>{{ col.label }}</template>
                    </th>
                </tr>
            </thead>
            <tbody>
                <tr
                    v-for="row in rows"
                    :key="row[rowKey]"
                    :class="{ 'is-selected': selected !== null && row[rowKey] === selected }"
                    :tabindex="clickable ? 0 : undefined"
                    @click="clickable && onRowClick($event, row)"
                    @keydown="clickable && onRowKey($event, row)"
                >
                    <td v-for="col in columns" :key="col.key" :class="{ 'is-num': col.num, 'is-strong': col.strong }">
                        <slot :name="`cell-${col.key}`" :row="row" :value="row[col.key]">{{ row[col.key] }}</slot>
                    </td>
                </tr>
                <tr v-if="!rows.length">
                    <td :colspan="columns.length" class="ui-text-center ui-muted"><slot name="empty">{{ empty }}</slot></td>
                </tr>
            </tbody>
        </table>
    </div>
</template>
