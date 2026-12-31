<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { router } from '@inertiajs/vue3';
import Icon from '@/Components/Icon.vue';

// Vuota propone le scorciatoie, scritta cerca in tutto il gestionale.
const props = defineProps({
    // [{ id, titolo, href, badge? }]
    scorciatoie: { type: Array, default: () => [] },
});

const query = ref('');
const open = ref(false);
const loading = ref(false);
const gruppi = ref([]);
const activeIndex = ref(-1);
const root = ref(null);
const inputWrap = ref(null);

let debounceTimer = null;
let controller = null;

const scritta = computed(() => query.value.trim().length >= 2);
const visibili = computed(() => (scritta.value ? gruppi.value : [{ chiave: 'vai', etichetta: 'Vai a', righe: props.scorciatoie }]));
const flatItems = computed(() => visibili.value.flatMap((g) => g.righe));

function focusInput() {
    inputWrap.value?.querySelector('input')?.focus();
}

function close() {
    open.value = false;
    activeIndex.value = -1;
}

function clear() {
    query.value = '';
    gruppi.value = [];
    loading.value = false;
    activeIndex.value = -1;
    focusInput();
}

async function runSearch(term) {
    if (controller) {
        controller.abort();
    }
    if (term.trim().length < 2) {
        controller = null;
        gruppi.value = [];
        loading.value = false;
        return;
    }

    const current = new AbortController();
    controller = current;
    loading.value = true;

    try {
        const res = await fetch(route('ricerca', { q: term.trim() }), {
            signal: current.signal,
            headers: {
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
            },
        });
        if (!res.ok) {
            throw new Error(`HTTP ${res.status}`);
        }
        const data = await res.json();
        if (controller !== current) {
            return;
        }
        gruppi.value = Array.isArray(data.gruppi) ? data.gruppi : [];
        activeIndex.value = flatItems.value.length ? 0 : -1;
    } catch (err) {
        if (err?.name !== 'AbortError' && controller === current) {
            gruppi.value = [];
        }
    } finally {
        if (controller === current) {
            loading.value = false;
        }
    }
}

function onInput(val) {
    query.value = val;
    clearTimeout(debounceTimer);
    if (val.trim().length < 2) {
        controller?.abort();
        controller = null;
        activeIndex.value = -1;
        gruppi.value = [];
        loading.value = false;
        open.value = true;
        return;
    }
    open.value = true;
    loading.value = true;
    debounceTimer = setTimeout(() => runSearch(val), 220);
}

function navigateTo(item) {
    if (!item?.href) {
        return;
    }
    close();
    query.value = '';
    gruppi.value = [];
    router.get(item.href);
}

function onKeydown(event) {
    if (!open.value) {
        return;
    }
    const items = flatItems.value;
    if (event.key === 'ArrowDown') {
        event.preventDefault();
        if (items.length) {
            activeIndex.value = (activeIndex.value + 1) % items.length;
        }
    } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        if (items.length) {
            activeIndex.value = (activeIndex.value - 1 + items.length) % items.length;
        }
    } else if (event.key === 'Enter' && activeIndex.value >= 0 && items[activeIndex.value]) {
        event.preventDefault();
        navigateTo(items[activeIndex.value]);
    } else if (event.key === 'Escape') {
        event.preventDefault();
        close();
    }
}

function onGlobalKey(event) {
    const tag = event.target?.tagName;
    const editable = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || event.target?.isContentEditable;
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        focusInput();
        return;
    }
    if (!editable && event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault();
        focusInput();
    }
}

function onOutside(event) {
    if (!root.value?.contains(event.target)) {
        close();
    }
}

function onFocusOut(event) {
    if (open.value && !root.value?.contains(event.relatedTarget)) {
        close();
    }
}

function itemFlatIndex(groupIdx, rowIdx) {
    let idx = 0;
    for (let i = 0; i < groupIdx; i++) {
        idx += visibili.value[i].righe.length;
    }
    return idx + rowIdx;
}

onMounted(() => {
    document.addEventListener('keydown', onGlobalKey);
    document.addEventListener('pointerdown', onOutside);
});

onBeforeUnmount(() => {
    clearTimeout(debounceTimer);
    controller?.abort();
    document.removeEventListener('keydown', onGlobalKey);
    document.removeEventListener('pointerdown', onOutside);
});
</script>

<template>
    <div ref="root" class="app-gsearch" @keydown="onKeydown" @focusout="onFocusOut">
        <div ref="inputWrap" class="app-gsearch-field">
            <UiInput
                :model-value="query"
                type="search"
                size="sm"
                placeholder="Cerca"
                aria-label="Cerca nel gestionale"
                :aria-expanded="String(open)"
                aria-autocomplete="list"
                autocomplete="off"
                @update:model-value="onInput"
                @focus="open = true"
            >
                <template #prefix>
                    <Icon name="search" :size="15" />
                </template>
                <template #suffix>
                    <button
                        v-if="query"
                        type="button"
                        class="pl-search-clear"
                        aria-label="Svuota ricerca"
                        @click="clear"
                    >
                        <Icon name="x" :size="14" />
                    </button>
                    <kbd v-else class="ui-kbd" aria-hidden="true">/</kbd>
                </template>
            </UiInput>
        </div>

        <div v-if="open" class="app-gsearch-panel" role="listbox" aria-label="Risultati ricerca">
            <div v-if="loading" class="app-gsearch-state">
                <UiSpinner size="sm" aria-label="Ricerca in corso" />
                <span class="ui-small ui-muted">Ricerca in corso…</span>
            </div>

            <template v-else-if="visibili.length">
                <div v-for="(gruppo, gi) in visibili" :key="gruppo.chiave" class="app-gsearch-group">
                    <div class="app-gsearch-head">{{ gruppo.etichetta }}</div>
                    <button
                        v-for="(item, ri) in gruppo.righe"
                        :key="item.id"
                        type="button"
                        role="option"
                        class="ui-dropdown-item app-gsearch-item"
                        :class="{ 'is-active': activeIndex === itemFlatIndex(gi, ri) }"
                        :aria-selected="String(activeIndex === itemFlatIndex(gi, ri))"
                        @mouseenter="activeIndex = itemFlatIndex(gi, ri)"
                        @click="navigateTo(item)"
                    >
                        <span class="app-gsearch-item-main">
                            <span class="app-gsearch-item-title">{{ item.titolo }}</span>
                            <span v-if="item.sottotitolo" class="app-gsearch-item-sub">{{ item.sottotitolo }}</span>
                        </span>
                        <span v-if="item.badge" class="app-gsearch-badge">{{ item.badge }}</span>
                    </button>
                </div>
            </template>

            <div v-else class="app-gsearch-state">
                <span class="ui-small ui-muted">Nessun risultato. Prova con il nome del cliente.</span>
            </div>
        </div>
    </div>
</template>
