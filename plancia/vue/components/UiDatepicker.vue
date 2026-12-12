<script setup>
import { computed, nextTick, onBeforeUnmount, ref, useId, watch } from 'vue';
import { useField } from './useField.js';

// Data con calendario italiano (settimana da lunedì). v-model in formato ISO "2026-12-24",
// l'utente vede e può digitare gg/mm/aaaa. min/max in ISO.
const props = defineProps({
    modelValue: { type: String, default: null },
    min: { type: String, default: null },
    max: { type: String, default: null },
    placeholder: { type: String, default: 'gg/mm/aaaa' },
    invalid: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    id: { type: String, default: null },
    required: { type: Boolean, default: false },
});

const emit = defineEmits(['update:modelValue']);

const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
const DOW = ['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom'];
const DOW_FULL = ['lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato', 'domenica'];
const pad = (n) => String(n).padStart(2, '0');
const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromISO = (s) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
    if (!m) {
        return null;
    }
    const d = new Date(+m[1], +m[2] - 1, +m[3]);
    return d.getFullYear() === +m[1] && d.getMonth() === +m[2] - 1 && d.getDate() === +m[3] ? d : null;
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

const { id, invalid, describedBy, required } = useField(props);
const uid = `ui-dp-${useId()}`;
const textError = ref(''); // messaggio di errore per data scritta a mano non valida o fuori intervallo
const hasError = computed(() => invalid.value || Boolean(textError.value));
const inRange = (d) => {
    if (!d) {
        return true;
    }
    const iso = toISO(d);
    return (!props.min || iso >= props.min) && (!props.max || iso <= props.max);
};
const todayAllowed = computed(() => inRange(new Date()));
const describe = computed(() => [`${uid}-fmt`, textError.value && `${uid}-err`, describedBy.value].filter(Boolean).join(' '));
const root = ref(null);
const grid = ref(null);
const open = ref(false);
const text = ref(toIT(fromISO(props.modelValue)));
const focus = ref(fromISO(props.modelValue) || new Date());

watch(() => props.modelValue, (v) => {
    text.value = toIT(fromISO(v));
    textError.value = '';
});

const view = computed(() => new Date(focus.value.getFullYear(), focus.value.getMonth(), 1));
const title = computed(() => `${MESI[view.value.getMonth()]} ${view.value.getFullYear()}`);
const weeks = computed(() => Array.from({ length: 6 }, (_, w) => days.value.slice(w * 7, w * 7 + 7)));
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
    if (d && !inRange(d)) {
        return;
    }
    textError.value = '';
    text.value = toIT(d);
    emit('update:modelValue', d ? toISO(d) : null);
    close(true);
}

function month(dir) {
    focus.value = new Date(focus.value.getFullYear(), focus.value.getMonth() + dir, 1);
}

// tiene il focus dentro min/max: le frecce non finiscono su giorni disabilitati
function clamp(d) {
    const iso = toISO(d);
    if (props.min && iso < props.min) {
        return fromISO(props.min);
    }
    return props.max && iso > props.max ? fromISO(props.max) : d;
}

function onGridKey(event) {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key];
    const f = focus.value;
    if (step) {
        focus.value = clamp(new Date(f.getFullYear(), f.getMonth(), f.getDate() + step));
    } else if (event.key === 'Home') {
        const dow = (f.getDay() + 6) % 7;
        focus.value = clamp(new Date(f.getFullYear(), f.getMonth(), f.getDate() - dow));
    } else if (event.key === 'End') {
        const dow = (f.getDay() + 6) % 7;
        focus.value = clamp(new Date(f.getFullYear(), f.getMonth(), f.getDate() + (6 - dow)));
    } else if (event.key === 'PageUp' || event.key === 'PageDown') {
        focus.value = clamp(new Date(f.getFullYear(), f.getMonth() + (event.key === 'PageUp' ? -1 : 1), f.getDate()));
    } else {
        return;
    }
    event.preventDefault();
    nextTick(() => grid.value?.querySelector('[tabindex="0"]')?.focus());
}

function commitText() {
    const d = fromIT(text.value);
    if (d) {
        if (!inRange(d)) {
            textError.value = 'Data fuori dall’intervallo consentito.';
            return;
        }
        textError.value = '';
        text.value = toIT(d);
        emit('update:modelValue', toISO(d));
    } else if (!text.value.trim()) {
        textError.value = '';
        emit('update:modelValue', null);
    } else {
        // resta nel campo con un messaggio: niente annullamento silenzioso
        textError.value = 'Data non valida: scrivi gg/mm/aaaa.';
    }
}

function onFocusOut(event) {
    if (open.value && !root.value?.contains(event.relatedTarget)) {
        close();
    }
}

// Esc chiude il calendario senza chiudere anche il modal che lo contiene
function onEsc(event) {
    if (open.value) {
        event.preventDefault();
        event.stopPropagation();
        close(true);
    }
}

onBeforeUnmount(() => document.removeEventListener('pointerdown', onOutside));
</script>

<template>
    <div ref="root" class="ui-datepicker" :class="{ 'is-open': open }" @focusout="onFocusOut">
        <span class="ui-input-group" :class="{ 'is-invalid': hasError, 'is-disabled': disabled }">
            <input
                :id="id"
                v-model="text"
                class="ui-input"
                inputmode="numeric"
                autocomplete="off"
                :disabled="disabled || undefined"
                :placeholder="placeholder"
                :aria-invalid="hasError || undefined"
                :aria-describedby="describe"
                :aria-required="required || undefined"
                :required="$props.required || undefined"
                @change="commitText"
                @keydown.down.prevent="!disabled && show(true)"
                @keydown.esc="onEsc"
                @keydown.enter.prevent="commitText"
            />
            <button type="button" class="ui-datepicker-toggle" :disabled="disabled || undefined" aria-label="Apri calendario" aria-haspopup="dialog" :aria-expanded="open" :aria-controls="`${uid}-cal`" @click="!disabled && (open ? close() : show(true))">
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><rect x="2.5" y="3.5" width="11" height="10" rx="2.5" /><path d="M2.5 7h11M5.5 2v3M10.5 2v3" /></svg>
            </button>
        </span>
        <span :id="`${uid}-fmt`" class="ui-sr-only">Formato gg/mm/aaaa</span>
        <span v-if="textError" :id="`${uid}-err`" class="ui-feedback" role="alert">{{ textError }}</span>
        <div :id="`${uid}-cal`" class="ui-popup ui-calendar" role="dialog" :aria-labelledby="`${uid}-title`" @keydown.esc="onEsc">
            <div class="ui-calendar-head">
                <button type="button" class="ui-calendar-nav" aria-label="Mese precedente" @click="month(-1)">
                    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3.5 5.5 8l4.5 4.5" /></svg>
                </button>
                <span :id="`${uid}-title`" class="ui-calendar-title" aria-live="polite">{{ title }}</span>
                <button type="button" class="ui-calendar-nav" aria-label="Mese successivo" @click="month(1)">
                    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.5 10.5 8 6 12.5" /></svg>
                </button>
            </div>
            <div ref="grid" class="ui-calendar-grid" role="grid" :aria-labelledby="`${uid}-title`" @keydown="onGridKey">
                <div class="ui-calendar-row" role="row">
                    <span v-for="(d, k) in DOW" :key="d" class="ui-calendar-dow" role="columnheader" :aria-label="DOW_FULL[k]">{{ d }}</span>
                </div>
                <div v-for="(week, w) in weeks" :key="w" class="ui-calendar-row" role="row">
                    <button
                        v-for="d in week"
                        :key="d.iso"
                        type="button"
                        role="gridcell"
                        class="ui-day"
                        :class="{ 'is-outside': d.outside, 'is-today': d.today, 'is-weekend': d.weekend }"
                        :aria-label="d.label"
                        :aria-selected="d.selected"
                        :aria-current="d.today ? 'date' : undefined"
                        :tabindex="d.focus ? 0 : -1"
                        :disabled="d.disabled"
                        @click="choose(fromISO(d.iso))"
                    >{{ d.day }}</button>
                </div>
            </div>
            <div class="ui-calendar-foot">
                <button type="button" :disabled="!todayAllowed || undefined" @click="choose(new Date())">Oggi</button>
                <button type="button" @click="choose(null)">Cancella</button>
            </div>
        </div>
    </div>
</template>
