import { computed, inject } from 'vue';

/**
 * Collega un controllo al UiField che lo contiene (id, stato di errore, aria-describedby).
 * @param {{ id?: string|null, invalid?: boolean }} props
 */
export function useField(props) {
    const field = inject('uiField', null);

    return {
        id: computed(() => props.id || field?.id || undefined),
        invalid: computed(() => props.invalid || !!field?.hasError()),
        describedBy: computed(() => field?.describedBy),
    };
}
