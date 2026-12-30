<script setup>
import { computed, useId } from 'vue';

// Tab a linea. Il contenuto di ogni tab va nello slot con il suo value:
// <UiTabs v-model="tab" :tabs="[{ value: 'ore', label: 'Ore' }]"><template #ore>…</template></UiTabs>
// Tastiera: frecce sinistra/destra, Home/Fine.
const props = defineProps({
    modelValue: { type: [String, Number], default: null },
    tabs: { type: Array, required: true },
    ariaLabel: { type: String, default: null },
});

const emit = defineEmits(['update:modelValue']);
const uid = useId();

const items = computed(() => props.tabs.map((t) => (typeof t === 'object' ? t : { value: t, label: t })));
const current = computed(() => props.modelValue ?? items.value[0]?.value);
const tabId = (t) => `ui-tab-${uid}-${t.value}`;
const panelId = `ui-panel-${uid}`;

function onKey(event) {
    const list = items.value.filter((t) => !t.disabled);
    if (!list.length) {
        return;
    }
    const i = list.findIndex((t) => t.value === current.value);
    const k = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: list.length - 1 }[event.key];
    if (k === undefined) {
        return;
    }
    event.preventDefault();
    const next = list[(k + list.length) % list.length];
    emit('update:modelValue', next.value);
    event.currentTarget.parentElement.children[items.value.indexOf(next)]?.focus();
}
</script>

<template>
    <div>
        <div class="ui-tabs" role="tablist" :aria-label="ariaLabel">
            <button
                v-for="t in items"
                :id="tabId(t)"
                :key="t.value"
                type="button"
                role="tab"
                class="ui-tab"
                :class="{ 'is-active': t.value === current }"
                :disabled="t.disabled || undefined"
                :aria-selected="t.value === current"
                :aria-controls="panelId"
                :tabindex="t.disabled ? -1 : (t.value === current ? 0 : -1)"
                @click="!t.disabled && $emit('update:modelValue', t.value)"
                @keydown="onKey"
            >
                {{ t.label }}
            </button>
        </div>
        <div
            :id="panelId"
            :key="current"
            class="ui-tab-panel"
            role="tabpanel"
            tabindex="0"
            :aria-labelledby="items.find((t) => t.value === current) ? tabId(items.find((t) => t.value === current)) : undefined"
        >
            <slot :name="current" />
        </div>
    </div>
</template>
