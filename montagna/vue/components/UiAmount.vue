<script setup>
// Un importo solo, al centro: etichetta, cifra grande, unità piccola, nota.
// card: superficie propria; compact: card più bassa, per una riga di riepilogo in cima alla pagina;
// alert: la card si alza e la cifra è rossa (solo ritardo, perdita, errore).
defineProps({
    label: { type: String, required: true },
    value: { type: [String, Number], required: true },
    unit: { type: String, default: null },
    note: { type: String, default: null },
    card: { type: Boolean, default: false },
    compact: { type: Boolean, default: false },
    alert: { type: Boolean, default: false },
});
</script>

<template>
    <div class="ui-amount" :class="[card && 'ui-card ui-card-surface', card && compact && 'is-compact', card && alert && 'is-alert']">
        <p class="ui-amount-label">{{ label }}</p>
        <b class="ui-amount-val" :class="{ 'is-danger': alert }">{{ value }}<i v-if="unit">{{ unit }}</i></b>
        <small v-if="note" class="ui-amount-note">{{ note }}</small>
    </div>
</template>
