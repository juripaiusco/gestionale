import { WAKE_MARGIN } from './useMotion.js';

/**
 * Direttiva v-reveal: l'elemento entra in dissolvenza quando arriva in vista.
 * app.directive('reveal', vReveal) oppure import locale in <script setup> come vReveal.
 */
export const vReveal = {
    mounted(el) {
        el.setAttribute('data-ui-reveal', '');
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                el.classList.add('is-in');
                observer.disconnect();
            }
        }, { threshold: 0.2, rootMargin: WAKE_MARGIN });
        observer.observe(el);
        el._uiReveal = observer;
    },
    unmounted(el) {
        el._uiReveal?.disconnect();
    },
};
