<script setup>
import { computed } from 'vue';

// Tab a linea. Il contenuto di ogni tab va nello slot con il suo value:
// <UiTabs v-model="tab" :tabs="[{ value: 'ore', label: 'Ore' }]"><template #ore>…</template></UiTabs>
const props = defineProps({
    modelValue: { type: [String, Number], default: null },
    tabs: { type: Array, required: true },
});

const emit = defineEmits(['update:modelValue']);

const items = computed(() => props.tabs.map((t) => (typeof t === 'object' ? t : { value: t, label: t })));
const current = computed(() => props.modelValue ?? items.value[0]?.value);

function move(event, dir) {
    const i = items.value.findIndex((t) => t.value === current.value);
    const next = items.value[(i + dir + items.value.length) % items.value.length];
    emit('update:modelValue', next.value);
    event.currentTarget.parentElement.children[items.value.indexOf(next)]?.focus();
}
</script>

<template>
    <div>
        <div class="ui-tabs" role="tablist">
            <button
                v-for="t in items"
                :key="t.value"
                type="button"
                role="tab"
                class="ui-tab"
                :class="{ 'is-active': t.value === current }"
                :aria-selected="t.value === current"
                :tabindex="t.value === current ? 0 : -1"
                @click="$emit('update:modelValue', t.value)"
                @keydown.right.prevent="move($event, 1)"
                @keydown.left.prevent="move($event, -1)"
            >
                {{ t.label }}
            </button>
        </div>
        <div class="ui-tab-panel" role="tabpanel" :key="current">
            <slot :name="current" />
        </div>
    </div>
</template>
