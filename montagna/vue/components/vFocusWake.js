import { whenWoke } from './useMotion.js';

/**
 * Direttiva v-focus-wake: sposta il focus sul controllo solo dopo il completamento del
 * risveglio (.ui-woke), così l'alone di focus non appare prima degli elementi (splash o
 * cambio pagina Inertia). Non ruba il focus se l'utente ha già selezionato un altro campo.
 * Funziona sia su <input> diretto sia su contenitori come <UiInput> con #prefix/#suffix.
 */
const FOCUSABLE = 'input:not([type="hidden"]):not([disabled]), textarea:not([disabled]), select:not([disabled])';

export const vFocusWake = {
    mounted(el, binding) {
        if (binding.value === false) {
            return;
        }
        const target = el.matches?.(FOCUSABLE) ? el : el.querySelector?.(FOCUSABLE);
        if (!target) {
            return;
        }
        el._uiFocusStop = whenWoke(() => {
            if (!target.isConnected || target.disabled) {
                return;
            }
            const active = document.activeElement;
            if (active && active !== document.body && active !== document.documentElement) {
                return;
            }
            target.focus({ preventScroll: true });
        });
    },
    beforeUnmount(el) {
        el._uiFocusStop?.();
    },
};
