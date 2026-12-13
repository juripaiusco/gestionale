import { observeWakeLine } from './useMotion.js';

/**
 * Direttiva v-reveal: l'elemento entra in dissolvenza quando arriva in vista.
 * app.directive('reveal', vReveal) oppure import locale in <script setup> come vReveal.
 */
export const vReveal = {
    mounted(el) {
        el.setAttribute('data-ui-reveal', '');
        el._uiReveal = observeWakeLine(el, () => el.classList.add('is-in'), 0.2);
    },
    unmounted(el) {
        el._uiReveal?.();
    },
};
