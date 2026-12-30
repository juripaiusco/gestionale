import { observeWakeLine } from './useMotion.js';

/**
 * Direttiva v-reveal: l'elemento entra in dissolvenza quando arriva in vista.
 * app.directive('reveal', vReveal) oppure import locale in <script setup> come vReveal.
 */
export const vReveal = {
    mounted(el) {
        el.setAttribute('data-ui-reveal', '');
        el._uiReveal = observeWakeLine(el, () => {
            el.classList.add('is-in');
            // in una sequenza (data-ui-stagger sul padre) basta il primo: i fratelli partono insieme col loro --ui-i
            const group = el.parentElement?.hasAttribute('data-ui-stagger') ? el.parentElement.children : [];
            [...group].forEach((c) => {
                if (c.hasAttribute('data-ui-reveal')) {
                    c.classList.add('is-in');
                }
            });
        }, 0.2);
    },
    unmounted(el) {
        el._uiReveal?.();
    },
};
