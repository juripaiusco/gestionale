<script setup>
// Le tre letture sempre in vista: visore a segmenti nella testata, a pannello nel menu del telefono.
// La misura è fissa (--n caratteri per casella): cambiando i valori non si sposta niente.
import { computed } from 'vue';
import { Link } from '@inertiajs/vue3';
import { daIso, euro, giornoBreve, plurale, quando } from '@/lib/formato';

const props = defineProps({
    telemetry: { type: Object, required: true },
    pannello: { type: Boolean, default: false },
});

const letture = computed(() => {
    const { fatturatoBloccato, fattureScaduteCount: scadute, progettiARischio: rischio, prossimaScadenza: s } = props.telemetry;
    return [
        {
            etichetta: 'Fatture scadute',
            breve: 'Scadute',
            // nove caratteri: fino a 999.999 €, oltre in milioni
            valore: fatturatoBloccato < 1e6 ? euro(fatturatoBloccato) : `${(fatturatoBloccato / 1e6).toLocaleString('it-IT', { maximumFractionDigits: 2 })} M€`,
            n: 9,
            allarme: scadute > 0,
            titolo: scadute ? `${plurale(scadute, 'fattura scaduta', 'fatture scadute')}: ${euro(fatturatoBloccato)}` : 'Nessuna fattura scaduta',
            href: scadute ? route('fatture', { stato: 'scaduta' }) : route('fatture'),
        },
        {
            etichetta: 'A rischio',
            breve: 'A rischio',
            valore: String(Math.min(rischio, 99)),
            n: 2,
            allarme: rischio > 0,
            titolo: rischio ? `${plurale(rischio, 'progetto', 'progetti')} a rischio o in ritardo` : 'Nessun progetto a rischio',
            href: `${route('dashboard')}#progetti`,
        },
        {
            etichetta: 'Scadenza',
            breve: 'Scadenza',
            valore: !s ? '–' : { 0: 'oggi', 1: 'domani' }[s.giorni] ?? giornoBreve(daIso(s.dataIso)),
            n: 6,
            allarme: Boolean(s) && s.giorni < 0,
            titolo: s ? `${[s.nome, s.cliente].filter(Boolean).join(', ')}: ${giornoBreve(daIso(s.dataIso))}, ${quando(s.giorni)}` : 'Nessuna scadenza attiva',
            href: s?.href ?? route('scadenze'),
        },
    ];
});
</script>

<template>
    <div class="ui-screen is-fixed" :class="pannello ? 'ui-screen-panel' : 'ui-screen-segments'" role="group" aria-label="Letture">
        <component :is="pannello ? 'span' : 'div'" :class="pannello ? 'ui-screen-cells is-centered' : 'app-letture-riga'">
            <Link v-for="l in letture" :key="l.etichetta" :href="l.href" :class="pannello ? 'ui-screen-cell' : 'ui-screen-seg'" :title="l.titolo">
                <span class="ui-screen-label">{{ pannello ? l.breve : l.etichetta }}</span>
                <span class="ui-screen-val" :class="{ 'is-alert': l.allarme }" :style="{ '--n': l.n }">{{ l.valore }}</span>
            </Link>
        </component>
    </div>
</template>
