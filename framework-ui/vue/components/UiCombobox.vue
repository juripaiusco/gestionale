<script setup>
import { computed, nextTick, ref, useId, watch } from 'vue';
import { useField } from './useField.js';

// Ricerca + selezione singola o multipla, con valori nuovi opzionali.
// options: stringhe oppure { value, label, meta?, disabled? }.
// <UiCombobox v-model="clienteId" :options="clienti" placeholder="Cerca un cliente" />
// <UiCombobox v-model="tag" :options="tags" multiple creatable @create="aggiungiTag" />
const props = defineProps({
    modelValue: { type: [String, Number, Array, null], default: null },
    options: { type: Array, default: () => [] },
    multiple: { type: Boolean, default: false },
    creatable: { type: Boolean, default: false },
    placeholder: { type: String, default: 'Cerca…' },
    empty: { type: String, default: 'Nessun risultato' },
    invalid: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    id: { type: String, default: null },
    required: { type: Boolean, default: false },
});

const emit = defineEmits(['update:modelValue', 'create', 'search']);

const { id, invalid, describedBy, required } = useField(props);
const listId = `ui-cb-${useId()}`;
const input = ref(null);
const list = ref(null);
const open = ref(false);
const query = ref('');
const active = ref(0);

const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const items = computed(() => props.options.map((o) => (typeof o === 'object' ? o : { value: o, label: String(o) })));
const selected = computed(() => (props.multiple ? props.modelValue ?? [] : props.modelValue === null || props.modelValue === '' ? [] : [props.modelValue]));
const isSelected = (v) => selected.value.includes(v);
const selectedItems = computed(() => selected.value.map((v) => items.value.find((o) => o.value === v) ?? { value: v, label: String(v) }));

const filtered = computed(() => {
    const q = norm(query.value.trim());
    return q ? items.value.filter((o) => norm(o.label).includes(q)) : items.value;
});
const canCreate = computed(() => {
    const q = query.value.trim();
    return props.creatable && q && !items.value.some((o) => norm(o.label) === norm(q));
});
const rows = computed(() => [...filtered.value, ...(canCreate.value ? [{ create: true, label: query.value.trim() }] : [])]);

function highlight(label) {
    const q = query.value.trim();
    const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    if (!q) {
        return esc(label);
    }
    const i = norm(label).indexOf(norm(q));
    return i < 0 ? esc(label) : `${esc(label.slice(0, i))}<mark>${esc(label.slice(i, i + q.length))}</mark>${esc(label.slice(i + q.length))}`;
}

function show() {
    if (props.disabled) {
        return;
    }
    if (!open.value) {
        open.value = true;
        active.value = 0;
        if (!props.multiple) {
            query.value = '';
        }
    }
}

function hide() {
    open.value = false;
    query.value = '';
}

function pick(row) {
    if (props.disabled || !row || row.disabled) {
        return;
    }
    if (row.create) {
        emit('create', row.label);
        const value = row.label;
        emit('update:modelValue', props.multiple ? [...selected.value, value] : value);
    } else if (props.multiple) {
        emit('update:modelValue', isSelected(row.value) ? selected.value.filter((v) => v !== row.value) : [...selected.value, row.value]);
    } else {
        emit('update:modelValue', row.value);
    }
    if (props.multiple) {
        query.value = '';
        input.value?.focus();
    } else {
        hide();
    }
}

function remove(value) {
    if (props.disabled) {
        return;
    }
    emit('update:modelValue', selected.value.filter((v) => v !== value));
}

function move(dir) {
    show();
    const n = rows.value.length || 1;
    active.value = (active.value + dir + n) % n;
    nextTick(() => list.value?.querySelector('.is-active')?.scrollIntoView({ block: 'nearest' }));
}

function onKey(event) {
    if (event.key === 'ArrowDown') {
        event.preventDefault();
        move(1);
    } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        move(-1);
    } else if (event.key === 'Enter' && open.value) {
        event.preventDefault();
        pick(rows.value[active.value]);
    } else if (event.key === 'Escape' && open.value) {
        // chiude la lista senza chiudere anche il modal che la contiene
        event.preventDefault();
        event.stopPropagation();
        hide();
    } else if (event.key === 'Backspace' && props.multiple && !query.value && selected.value.length) {
        remove(selected.value[selected.value.length - 1]);
    }
}

function onBlur() {
    setTimeout(hide, 120);
}

watch(query, (q) => {
    active.value = 0;
    emit('search', q);
});

const display = computed(() => {
    if (props.multiple || open.value) {
        return query.value;
    }
    return selectedItems.value[0]?.label ?? '';
});
</script>

<template>
    <div class="ui-combobox" :class="{ 'is-open': open, 'is-multiple': multiple, 'is-invalid': invalid, 'is-disabled': disabled }">
        <div class="ui-combobox-control" @mousedown.self.prevent="!disabled && (input.focus(), show())">
            <template v-if="multiple">
                <span v-for="item in selectedItems" :key="item.value" class="ui-chip">
                    {{ item.label }}
                    <button type="button" :disabled="disabled || undefined" :aria-label="`Rimuovi ${item.label}`" @mousedown.prevent @click="remove(item.value)">
                        <svg viewBox="0 0 10 10" stroke="currentColor" stroke-width="1.5"><path d="M2 2l6 6M8 2 2 8" /></svg>
                    </button>
                </span>
            </template>
            <input
                :id="id"
                ref="input"
                class="ui-combobox-input"
                role="combobox"
                autocomplete="off"
                aria-autocomplete="list"
                :disabled="disabled || undefined"
                :aria-expanded="open"
                :aria-controls="listId"
                :aria-activedescendant="open && rows.length ? `${listId}-${active}` : undefined"
                :aria-invalid="invalid || undefined"
                :aria-describedby="describedBy"
                :aria-required="required || undefined"
                :placeholder="multiple && selected.length ? '' : placeholder"
                :value="display"
                @focus="show"
                @blur="onBlur"
                @input="query = $event.target.value; show()"
                @keydown="onKey"
            />
            <span class="ui-combobox-caret" />
        </div>
        <div class="ui-popup">
            <ul :id="listId" ref="list" class="ui-listbox" role="listbox" :aria-multiselectable="multiple || undefined" @mousedown.prevent>
                <li
                    v-for="(row, i) in rows"
                    :id="`${listId}-${i}`"
                    :key="row.create ? '__create' : row.value"
                    class="ui-option"
                    :class="{ 'is-active': i === active, 'is-create': row.create }"
                    role="option"
                    :aria-selected="!row.create && isSelected(row.value)"
                    :aria-disabled="row.disabled || undefined"
                    @mousemove="active = i"
                    @click="pick(row)"
                >
                    <template v-if="row.create">Aggiungi «{{ row.label }}»</template>
                    <template v-else>
                        <span v-html="highlight(row.label)" />
                        <span v-if="row.meta" class="ui-option-meta">{{ row.meta }}</span>
                    </template>
                </li>
                <li v-if="!rows.length" class="ui-listbox-empty">{{ empty }}</li>
            </ul>
        </div>
    </div>
</template>
