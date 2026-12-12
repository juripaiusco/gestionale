<script setup>
import { nextTick, onBeforeUnmount, ref, watch } from 'vue';

// Sidebar dell'app. Slot: #brand, default (gruppi di UiNavLink), #foot.
// Sotto i 1024px diventa un pannello: v-model:open lo apre, di solito da un bottone
// <UiButton class="ui-app-menu" variant="soft" icon size="sm" aria-label="Apri il menu" @click="menu = true">.
// Esc, il fondo o un link lo chiudono; il focus torna al bottone.
const props = defineProps({
    open: { type: Boolean, default: false },
    ariaLabel: { type: String, default: 'Menu principale' },
});

const emit = defineEmits(['update:open']);
const FOCUSABLE = 'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';
const el = ref(null);
const wide = typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)') : null;
let opener = null;

function close() {
    emit('update:open', false);
}

function onWide(e) {
    if (e.matches && props.open) {
        close();
    }
}

function onDocKey(e) {
    if (e.key === 'Escape' && props.open) {
        e.preventDefault();
        e.stopPropagation();
        close();
    }
}

watch(
    () => props.open,
    async (isOpen, wasOpen) => {
        if (isOpen) {
            opener = document.activeElement;
            wide?.addEventListener('change', onWide);
            document.addEventListener('keydown', onDocKey);
            document.documentElement.style.overflow = 'hidden';
            await nextTick();
            const first = [...(el.value?.querySelectorAll(FOCUSABLE) ?? [])].find((n) => n.offsetParent !== null);
            (first || el.value)?.focus();
        } else if (wasOpen) {
            // solo alla chiusura vera: al montaggio (immediate) non tocca lo scroll bloccato da altri overlay
            wide?.removeEventListener('change', onWide);
            document.removeEventListener('keydown', onDocKey);
            document.documentElement.style.overflow = '';
            opener?.focus?.();
            opener = null;
        }
    },
    { immediate: true },
);

onBeforeUnmount(() => {
    wide?.removeEventListener('change', onWide);
    document.removeEventListener('keydown', onDocKey);
    if (props.open) {
        document.documentElement.style.overflow = '';
    }
});

function onKey(e) {
    if (!props.open) {
        return;
    }
    if (e.key === 'Tab') {
        const f = [...(el.value?.querySelectorAll(FOCUSABLE) ?? [])].filter((n) => n.offsetParent !== null);
        if (!f.length) {
            e.preventDefault();
            return;
        }
        const first = f[0];
        const last = f[f.length - 1];
        if (!el.value.contains(document.activeElement)) {
            e.preventDefault();
            first.focus();
        } else if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
        }
    }
}

function onClick(e) {
    if (props.open && e.target.closest('a[href]')) {
        close();
    }
}
</script>

<template>
    <aside
        ref="el"
        class="ui-sidebar"
        :class="{ 'is-open': open }"
        :role="open ? 'dialog' : undefined"
        :aria-modal="open ? 'true' : undefined"
        :aria-label="open ? ariaLabel : undefined"
        @keydown="onKey"
        @click="onClick"
    >
        <slot name="brand" />
        <slot />
        <div v-if="$slots.foot" class="ui-sidebar-foot"><slot name="foot" /></div>
        <Teleport to="body">
            <div v-if="open" class="ui-backdrop is-open" @click="close" />
        </Teleport>
    </aside>
</template>
