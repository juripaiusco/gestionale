import { reactive } from 'vue';

const state = reactive({ items: [] });
let seq = 0;

/**
 * Notifiche brevi. Monta <UiToasts /> una volta nel layout, poi:
 * const { toast } = useToast(); toast('Ore registrate', { variant: 'dark' });
 */
export function useToast() {
    function dismiss(id) {
        const item = state.items.find((t) => t.id === id);
        if (item) {
            item.leaving = true;
            setTimeout(() => {
                state.items = state.items.filter((t) => t.id !== id);
            }, 350);
        }
    }

    function toast(message, { variant = '', timeout = 4200 } = {}) {
        const id = ++seq;
        state.items.push({ id, message, variant, leaving: false });
        if (timeout) {
            setTimeout(() => dismiss(id), timeout);
        }
        return id;
    }

    return { toasts: state, toast, dismiss };
}
