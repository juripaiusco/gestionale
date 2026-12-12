import { reactive } from 'vue';

const state = reactive({ items: [] });
const timers = new Map();
let seq = 0;

/**
 * Notifiche brevi. Monta <UiToasts /> una volta nel layout, poi:
 * const { toast } = useToast();
 * toast('Ore registrate', { variant: 'dark' });
 * toast('Registrazione eliminata', { action: 'Annulla', onAction: () => ripristina() });
 * Il timer si ferma con il mouse sopra o il focus dentro (pause/resume).
 */
export function useToast() {
    function dismiss(id) {
        clearTimeout(timers.get(id)?.handle);
        timers.delete(id);
        const item = state.items.find((t) => t.id === id);
        if (item) {
            item.leaving = true;
            setTimeout(() => {
                state.items = state.items.filter((t) => t.id !== id);
            }, 350);
        }
    }

    function arm(id) {
        const t = timers.get(id);
        if (t) {
            clearTimeout(t.handle);
            t.handle = setTimeout(() => dismiss(id), t.timeout);
        }
    }

    function pause(id) {
        clearTimeout(timers.get(id)?.handle);
    }

    function resume(id) {
        arm(id);
    }

    function act(id) {
        state.items.find((t) => t.id === id)?.onAction?.();
        dismiss(id);
    }

    function toast(message, { variant = '', timeout = 5000, action = '', onAction = null } = {}) {
        const id = ++seq;
        state.items.push({ id, message, variant, action, onAction, leaving: false });
        if (timeout) {
            timers.set(id, { timeout, handle: null });
            arm(id);
        }
        return id;
    }

    return { toasts: state, toast, dismiss, pause, resume, act };
}
