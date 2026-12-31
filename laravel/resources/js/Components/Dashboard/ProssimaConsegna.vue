<script setup>
// Lastra avvitata con la prossima consegna: solo dati. La vernice si scheggia quando la data o le ore premono.
import { computed } from 'vue';
import { daIso, giornoBreve, quando } from '@/lib/formato';
import { nome, PAREGGIO, quota, testoOre, usura } from '@/lib/progetti';

const props = defineProps({
    // Il contenitore con la data più vicina, null se nessuno ha una data.
    progetto: { type: Object, default: null },
});

const ruggine = computed(() => (props.progetto ? usura(props.progetto) : 0));
const nota = computed(() => {
    const p = props.progetto;
    return `${testoOre(p)}${quota(p) > PAREGGIO ? ', oltre il pareggio' : ruggine.value ? '' : ', in linea'}`;
});
</script>

<template>
    <div class="ui-card ui-bolts dash-prossima" :class="{ 'ui-worn': ruggine }" data-ui-theme="dark" :data-ui-worn="ruggine || undefined">
        <p>Prossima consegna</p>
        <template v-if="progetto">
            <b>{{ nome(progetto) }}</b>
            <p><strong>{{ giornoBreve(daIso(progetto.deadlineIso)) }}, {{ quando(progetto.stato.giorni) }}</strong></p>
            <p>{{ nota }}</p>
        </template>
        <template v-else>
            <b>Nessuna in programma</b>
            <p>Nessun contenitore aperto ha una data di consegna.</p>
        </template>
    </div>
</template>
