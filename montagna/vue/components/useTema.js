/*
 * Giorno e notte scelti da chi usa l'app, salvati nel browser. Senza scelta vale il sistema.
 * Gemello di Montagna.setTheme() in js/montagna.js.
 */
import { ref } from 'vue';

const THEME_KEY = 'ui-theme';
const sistema = typeof matchMedia !== 'undefined' ? matchMedia('(prefers-color-scheme: dark)') : null;
const inVigore = () => document.documentElement.dataset.uiTheme || (sistema?.matches ? 'dark' : 'light');

/** Tema in vigore, reattivo: 'light' | 'dark'. */
export const tema = ref('light');

/** 'light' | 'dark', oppure null = come il sistema. */
export function setTheme(scelta = null) {
    const root = document.documentElement;
    if (scelta) {
        root.dataset.uiTheme = scelta;
    } else {
        delete root.dataset.uiTheme;
    }
    try {
        if (scelta) {
            localStorage.setItem(THEME_KEY, scelta);
        } else {
            localStorage.removeItem(THEME_KEY);
        }
    } catch {
        // storage non disponibile: la scelta vale per questa pagina
    }
    tema.value = inVigore();
}

if (typeof document !== 'undefined') {
    try {
        const salvato = localStorage.getItem(THEME_KEY);
        if (salvato) {
            document.documentElement.dataset.uiTheme = salvato;
        }
    } catch {
        // storage non disponibile
    }
    tema.value = inVigore();
    sistema?.addEventListener('change', () => {
        tema.value = inVigore();
    });
}
