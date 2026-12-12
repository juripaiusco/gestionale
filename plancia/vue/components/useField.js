import { computed, inject } from 'vue';

/**
 * Collega un controllo al UiField che lo contiene (id, etichetta, errore, aria-describedby, obbligatorio).
 * aria-describedby c'è solo quando il campo ha davvero un aiuto o un errore.
 * @param {{ id?: string|null, invalid?: boolean, required?: boolean }} props
 */
export function useField(props) {
    const field = inject('uiField', null);

    return {
        id: computed(() => props.id || field?.id || undefined),
        labelId: computed(() => field?.labelId?.()),
        invalid: computed(() => props.invalid || !!field?.hasError()),
        describedBy: computed(() => field?.describedBy?.()),
        required: computed(() => !!props.required || !!field?.required?.()),
    };
}
