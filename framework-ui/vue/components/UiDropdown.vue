<script setup>
import { nextTick, onBeforeUnmount, ref } from 'vue';

// Menu a tendina. Slot #trigger riceve { toggle, open }; slot default con UiDropdownItem.
// <UiDropdown align="end"><template #trigger="{ toggle }"><UiButton variant="soft" @click="toggle">Azioni</UiButton></template> … </UiDropdown>
defineProps({ align: { type: String, default: 'start' } });

const open = ref(false);
const root = ref(null);
const menu = ref(null);

function onOutside(event) {
    if (!root.value?.contains(event.target)) {
        close();
    }
}

function close() {
    open.value = false;
    document.removeEventListener('pointerdown', onOutside);
}

async function toggle() {
    open.value = !open.value;
    if (open.value) {
        document.addEventListener('pointerdown', onOutside);
        await nextTick();
        menu.value?.querySelector('.ui-dropdown-item')?.focus({ preventScroll: true });
    } else {
        close();
    }
}

function onKey(event) {
    const items = [...(menu.value?.querySelectorAll('.ui-dropdown-item') ?? [])];
    const i = items.indexOf(document.activeElement);
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        items[(i + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
    }
    if (event.key === 'Escape') {
        close();
    }
}

onBeforeUnmount(close);
defineExpose({ close, toggle });
</script>

<template>
    <div ref="root" class="ui-dropdown" :class="{ 'is-open': open }" @keydown="onKey">
        <slot name="trigger" :toggle="toggle" :open="open" />
        <div ref="menu" class="ui-dropdown-menu" :class="{ 'is-end': align === 'end' }" role="menu" @click="close">
            <slot :close="close" />
        </div>
    </div>
</template>
