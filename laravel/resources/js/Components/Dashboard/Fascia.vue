<script setup>
// Denaro: il totale al centro a sinistra, a destra ciò che lo compone.
import { useId } from 'vue';

defineProps({
    title: { type: String, required: true },
    value: { type: String, required: true },
    note: { type: String, default: null },
});

const id = useId();
</script>

<template>
    <section class="ui-card ui-card-surface dash-fascia" :aria-labelledby="id">
        <div class="ui-amount dash-totale">
            <h2 :id="id">{{ title }}</h2>
            <b class="ui-amount-val">{{ value }}<i>€</i></b>
            <small v-if="note" class="ui-amount-note">{{ note }}</small>
        </div>
        <div><slot /></div>
    </section>
</template>
