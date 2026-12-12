<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { useField } from './useField.js';

// Data con calendario italiano (settimana da lunedì). v-model in formato ISO "2026-12-24",
// l'utente vede e può digitare gg/mm/aaaa. min/max in ISO.
const props = defineProps({
    modelValue: { type: String, default: null },
    min: { type: String, default: null },
    max: { type: String, default: null },
    placeholder: { type: String, default: 'gg/mm/aaaa' },
    invalid: { type: Boolean, default: false },
    id: { type: String, default: null },
});

const emit = defineEmits(['update:modelValue']);

const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
const DOW = ['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom'];
const pad = (n) => String(n).padStart(2, '0');
const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromISO = (s) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
};
const toIT = (d) => (d ? `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}` : '');
function fromIT(s) {
    const m = /^\s*(\d{1,2})[/.-](\d{1,2})[/.-](\d{2}|\d{4})\s*$/.exec(s || '');
    if (!m) {
        return null;
    }
    const d = new Date(m[3].length === 2 ? 2000 + +m[3] : +m[3], +m[2] - 1, +m[1]);
    return d.getMonth() === +m[2] - 1 ? d : null;
}

const { id, invalid, describedBy } = useField(props);
const root = ref(null);
const grid = ref(null);
const open = ref(false);
const text = ref(toIT(fromISO(props.modelValue)));
const focus = ref(fromISO(props.modelValue) || new Date());

watch(() => props.modelValue, (v) => {
    text.value = toIT(fromISO(v));
});

const view = computed(() => new Date(focus.value.getFullYear(), focus.value.getMonth(), 1));
const title = computed(() => `${MESI[view.value.getMonth()]} ${view.value.getFullYear()}`);
const days = computed(() => {
    const first = view.value;
    const start = new Date(first.getFullYear(), first.getMonth(), 1 - ((first.getDay() + 6) % 7));
    const today = toISO(new Date());
    return Array.from({ length: 42 }, (_, i) => {
        const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
        const iso = toISO(d);
        return {
            iso,
            day: d.getDate(),
            label: `${d.getDate()} ${MESI[d.getMonth()]} ${d.getFullYear()}`,
            outside: d.getMonth() !== first.getMonth(),
            weekend: d.getDay() % 6 === 0,
            today: iso === today,
            selected: iso === props.modelValue,
            focus: iso === toISO(focus.value),
            disabled: (props.min && iso < props.min) || (props.max && iso > props.max),
        };
    });
});

function onOutside(event) {
    if (!root.value?.contains(event.target)) {
        close();
    }
}

function show(focusDay = false) {
    focus.value = fromISO(props.modelValue) || new Date();
    open.value = true;
    document.addEventListener('pointerdown', onOutside);
    if (focusDay) {
        nextTick(() => grid.value?.querySelector('[tabindex="0"]')?.focus());
    }
}

function close(refocus = false) {
    open.value = false;
    document.removeEventListener('pointerdown', onOutside);
    if (refocus) {
        root.value?.querySelector('.ui-input')?.focus();
    }
}

function choose(d) {
    emit('update:modelValue', d ? toISO(d) : null);
    close(true);
}

function month(dir) {
    focus.value = new Date(focus.value.getFullYear(), focus.value.getMonth() + dir, 1);
}

function onGridKey(event) {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key];
    const f = focus.value;
    if (step) {
        focus.value = new Date(f.getFullYear(), f.getMonth(), f.getDate() + step);
    } else if (event.key === 'PageUp' || event.key === 'PageDown') {
        focus.value = new Date(f.getFullYear(), f.getMonth() + (event.key === 'PageUp' ? -1 : 1), f.getDate());
    } else if (event.key === 'Escape') {
        close(true);
        return;
    } else {
        return;
    }
    event.preventDefault();
    nextTick(() => grid.value?.querySelector('[tabindex="0"]')?.focus());
}

function commitText() {
    const d = fromIT(text.value);
    if (d) {
        emit('update:modelValue', toISO(d));
    } else if (!text.value.trim()) {
        emit('update:modelValue', null);
    } else {
        text.value = toIT(fromISO(props.modelValue));
    }
}

onBeforeUnmount(() => document.removeEventListener('pointerdown', onOutside));
</script>

<template>
    <div ref="root" class="ui-datepicker" :class="{ 'is-open': open }">
        <span class="ui-input-group" :class="{ 'is-invalid': invalid }">
            <input
                :id="id"
                v-model="text"
                class="ui-input"
                inputmode="numeric"
                autocomplete="off"
                :placeholder="placeholder"
                :aria-invalid="invalid || undefined"
                :aria-describedby="describedBy"
                @change="commitText"
                @keydown.down.prevent="show(true)"
                @keydown.esc="close()"
                @keydown.enter.prevent="commitText"
            />
            <button type="button" class="ui-datepicker-toggle" aria-label="Apri calendario" aria-haspopup="dialog" :aria-expanded="open" @click="open ? close() : show(true)">
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><rect x="2.5" y="3.5" width="11" height="10" rx="2.5" /><path d="M2.5 7h11M5.5 2v3M10.5 2v3" /></svg>
            </button>
        </span>
        <div class="ui-popup ui-calendar" role="dialog" aria-label="Scegli una data" @keydown.esc="close(true)">
            <div class="ui-calendar-head">
                <button type="button" class="ui-calendar-nav" aria-label="Mese precedente" @click="month(-1)">
                    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3.5 5.5 8l4.5 4.5" /></svg>
                </button>
                <span class="ui-calendar-title" aria-live="polite">{{ title }}</span>
                <button type="button" class="ui-calendar-nav" aria-label="Mese successivo" @click="month(1)">
                    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.5 10.5 8 6 12.5" /></svg>
                </button>
            </div>
            <div ref="grid" class="ui-calendar-grid" role="grid" @keydown="onGridKey">
                <span v-for="d in DOW" :key="d" class="ui-calendar-dow" aria-hidden="true">{{ d }}</span>
                <button
                    v-for="d in days"
                    :key="d.iso"
                    type="button"
                    class="ui-day"
                    :class="{ 'is-outside': d.outside, 'is-today': d.today, 'is-weekend': d.weekend }"
                    :aria-label="d.label"
                    :aria-selected="d.selected"
                    :tabindex="d.focus ? 0 : -1"
                    :disabled="d.disabled"
                    @click="choose(fromISO(d.iso))"
                >{{ d.day }}</button>
            </div>
            <div class="ui-calendar-foot">
                <button type="button" @click="choose(new Date())">Oggi</button>
                <button type="button" @click="choose(null)">Cancella</button>
            </div>
        </div>
    </div>
</template>
