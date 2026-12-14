import { onBeforeUnmount, onMounted } from 'vue';

const SKIP_SELECTOR = 'a[href], button, textarea, select, [role="button"], [role="link"], [contenteditable="true"]';

/**
 * Rende affidabile l'invio con Invio nei form Auth anche quando:
 * - il focus non è ancora su un input (durante splash/risveglio o dopo autofill);
 * - il focus è su un checkbox (es. "Ricordami") o su una zona neutra della card;
 * - il browser/password manager ha compilato gli input senza scatenare l'evento input.
 */
export function useAuthEnterSubmit(formEl, form, onSubmit, fields = []) {
    function syncAutofill() {
        const root = formEl.value;
        if (!root) {
            return;
        }
        for (const field of fields) {
            const input = root.querySelector(`#${CSS.escape(field)}`);
            if (input && typeof input.value === 'string' && input.value !== form[field]) {
                form[field] = input.value;
            }
        }
    }

    function runSubmit() {
        if (form.processing) {
            return;
        }
        syncAutofill();
        onSubmit();
    }

    function onKeydown(e) {
        if (e.defaultPrevented || e.isComposing || e.key !== 'Enter') {
            return;
        }
        if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) {
            return;
        }
        const target = e.target;
        if (target instanceof Element && target.closest(SKIP_SELECTOR)) {
            return;
        }
        e.preventDefault();
        runSubmit();
    }

    onMounted(() => {
        window.addEventListener('keydown', onKeydown);
    });

    onBeforeUnmount(() => {
        window.removeEventListener('keydown', onKeydown);
    });

    return { runSubmit, syncAutofill };
}
