<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';

// Menu a tendina. Slot #trigger riceve { toggle, open }; slot default con UiDropdownItem.
// <UiDropdown align="end"><template #trigger="{ toggle }"><UiButton variant="soft" @click="toggle">Azioni</UiButton></template> … </UiDropdown>
// Il trigger riceve da solo aria-haspopup, aria-expanded e aria-controls.
// Tastiera: frecce, Home/Fine, Esc (torna al trigger), Tab chiude.
defineProps({
    align: { type: String, default: 'start' },
    up: { type: Boolean, default: false },
});

const open = ref(false);
const root = ref(null);
const menu = ref(null);
const menuId = `ui-dd-${useId()}`;
const triggerId = `ui-dd-t-${useId()}`;

// le scelte dentro il menu (role="menuitemradio") si raggiungono con le frecce ma non lo chiudono
const items = () => [...(menu.value?.querySelectorAll(':is(.ui-dropdown-item, [role="menuitemradio"]):not(:disabled):not([aria-disabled="true"])') ?? [])];
const trigger = () => root.value?.querySelector('button, a[href], [tabindex]:not([tabindex="-1"])');

function syncTrigger() {
    const t = trigger();
    if (!t || menu.value?.contains(t)) {
        return;
    }
    if (!t.id) {
        t.id = triggerId;
    }
    // qui e non nel template: al primo render il trigger non è ancora nel DOM e il suo id va letto dopo
    menu.value?.setAttribute('aria-labelledby', t.id);
    t.setAttribute('aria-haspopup', 'menu');
    t.setAttribute('aria-expanded', String(open.value));
    t.setAttribute('aria-controls', menuId);
}

function onOutside(event) {
    if (!root.value?.contains(event.target)) {
        close();
    }
}

function close(refocus = false) {
    const wasOpen = open.value;
    open.value = false;
    document.removeEventListener('pointerdown', onOutside);
    if (wasOpen && refocus === true) {
        trigger()?.focus();
    }
}

async function toggle() {
    if (open.value) {
        close();
        return;
    }
    open.value = true;
    document.addEventListener('pointerdown', onOutside);
    await nextTick();
    items()[0]?.focus({ preventScroll: true });
}

async function onKey(event) {
    if (!open.value && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
        event.preventDefault();
        await toggle();
        if (event.key === 'ArrowUp') {
            const list = items();
            list[list.length - 1]?.focus({ preventScroll: true });
        }
        return;
    }
    const list = items();
    const i = list.indexOf(document.activeElement);
    const next = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: list.length - 1 }[event.key];
    if (open.value && next !== undefined && list.length) {
        event.preventDefault();
        list[(next + list.length) % list.length].focus();
    }
    if (event.key === 'Escape' && open.value) {
        // non far chiudere anche il modal che contiene il menu
        event.preventDefault();
        event.stopPropagation();
        close(true);
    }
}

function onMenuClick(event) {
    const item = event.target.closest('.ui-dropdown-item');
    if (item && !item.disabled && item.getAttribute('aria-disabled') !== 'true') {
        close(true);
    }
}

function onFocusOut(event) {
    if (open.value && !root.value?.contains(event.relatedTarget)) {
        close();
    }
}

watch(open, syncTrigger, { flush: 'post' });
onMounted(syncTrigger);
onBeforeUnmount(() => close());
defineExpose({ close, toggle });
</script>

<template>
    <div ref="root" class="ui-dropdown" :class="{ 'is-open': open }" @keydown="onKey" @focusout="onFocusOut">
        <slot name="trigger" :toggle="toggle" :open="open" />
        <div :id="menuId" ref="menu" class="ui-dropdown-menu" :class="{ 'is-end': align === 'end', 'is-up': up }" role="menu" @click="onMenuClick">
            <slot :close="close" />
        </div>
    </div>
</template>
