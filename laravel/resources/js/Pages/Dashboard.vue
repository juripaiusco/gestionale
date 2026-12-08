<script setup>
import { computed } from 'vue';
import { Head, Link, router, usePage } from '@inertiajs/vue3';
import AppLayout from '@/Layouts/AppLayout.vue';
import Icon from '@/Components/Icon.vue';
import WidgetHeader from '@/Components/Layout/WidgetHeader.vue';
import OreBar from '@/Components/OreBar.vue';

const props = defineProps({
    progetti: { type: Object, required: true },
    scadenze: { type: Object, required: true },
    fatture: { type: Object, required: true },
    spese: { type: Object, required: true },
});

const userName = computed(() => usePage().props.auth?.user?.name ?? '');
const euro = (n) => Number(n ?? 0).toLocaleString('it-IT', { style: 'currency', currency: 'EUR' });

// Livello di urgenza → stile della pill.
const PILL = { urgente: 'pill-error', attenzione: 'pill-scheduled', neutro: 'pill-draft', ok: 'pill-done' };

const quando = (giorni) => {
    if (giorni < 0) return `scaduto da ${-giorni} gg`;
    if (giorni === 0) return 'oggi';
    return `tra ${giorni} gg`;
};

// Quante cose chiedono attenzione adesso, per il sottotitolo.
const urgenti = computed(() =>
    [props.progetti, props.scadenze, props.fatture, props.spese]
        .flatMap((b) => b.righe)
        .filter((r) => (r.stato?.livello ?? r.livello) === 'urgente').length,
);

function sollecito(f) {
    const oggetto = encodeURIComponent(`Sollecito pagamento fattura ${f.numero}`);
    const testo = encodeURIComponent(`Buongiorno,\nla fattura ${f.numero} di ${euro(f.importo)} risulta scaduta da ${f.ritardo} giorni. Potete verificare il pagamento?\n\nGrazie`);
    window.location.href = `mailto:${encodeURIComponent(f.email ?? '')}?subject=${oggetto}&body=${testo}`;
}
</script>

<template>
    <Head title="Dashboard" />

    <AppLayout current="dashboard" :user="userName">
        <div class="dash-head">
            <div>
                <h1>Ciao, {{ userName.split(' ')[0] }} 👋</h1>
                <p class="muted">{{ urgenti ? `${urgenti} cose da sistemare subito` : 'Niente di urgente' }}</p>
            </div>
        </div>

        <!-- 1. Progetti aperti -->
        <div class="card card-clip" style="margin-bottom: 1rem">
            <div class="card-pad card-pad--flush">
                <WidgetHeader title="Progetti aperti" :sub="`${progetti.totale} aperti, prima gli urgenti`">
                    <template #action>
                        <Link :href="route('contenitori', { stato: 'aperto' })" class="btn btn-light btn-sm">Tutti <Icon name="arrowRight" :size="15" /></Link>
                    </template>
                </WidgetHeader>
            </div>
            <table class="table table--responsive-cards">
                <tbody>
                    <tr v-if="progetti.righe.length === 0">
                        <td colspan="4" class="table-empty"><div class="table-empty__text">Nessun progetto aperto</div></td>
                    </tr>
                    <tr v-for="p in progetti.righe" :key="p.id" class="tr-clickable" @click="router.get(route('contenitori.edit', p.id))">
                        <td data-label="Codice"><b>{{ p.codice }}</b><div class="muted">{{ p.cliente ?? '—' }}</div></td>
                        <td data-label="Stato"><span class="pill" :class="PILL[p.stato.livello]"><span class="dot"></span>{{ p.stato.etichetta }}</span></td>
                        <td data-label="Deadline">{{ p.deadline ?? '—' }}<span v-if="p.stato.giorni !== null" class="muted"> · {{ quando(p.stato.giorni) }}</span></td>
                        <td data-label="Ore"><OreBar :usate="p.oreUsate" :vendute="p.oreVendute" /></td>
                    </tr>
                </tbody>
            </table>
        </div>

        <div class="stat-grid stat-grid--3">
            <!-- 2. Scadenze -->
            <div class="card card-clip">
                <div class="card-pad card-pad--flush">
                    <WidgetHeader title="Scadenze" sub="Servizi e rinnovi, prossimi 30 giorni">
                        <template #action>
                            <Link :href="route('scadenze', { stato: 'attive' })" class="btn btn-light btn-sm">Tutte <Icon name="arrowRight" :size="15" /></Link>
                        </template>
                    </WidgetHeader>
                </div>
                <table class="table">
                    <tbody>
                        <tr v-if="scadenze.righe.length === 0"><td class="table-empty"><div class="table-empty__text">Nessuna scadenza</div></td></tr>
                        <tr v-for="s in scadenze.righe" :key="s.id" class="tr-clickable" @click="router.get(s.href)">
                            <td><b>{{ s.descrizione }}</b><div class="muted">{{ s.cliente }}</div></td>
                            <td style="text-align: right"><span class="pill" :class="PILL[s.livello]"><span class="dot"></span>{{ quando(s.giorni) }}</span></td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <!-- 3. Fatture non pagate -->
            <div class="card card-clip">
                <div class="card-pad card-pad--flush">
                    <WidgetHeader title="Fatture da incassare" sub="Chi sollecitare, prima i ritardi">
                        <template #action>
                            <Link :href="route('fatture', { stato: 'scaduta' })" class="btn btn-light btn-sm">Tutte <Icon name="arrowRight" :size="15" /></Link>
                        </template>
                    </WidgetHeader>
                </div>
                <table class="table">
                    <tbody>
                        <tr v-if="fatture.righe.length === 0"><td class="table-empty"><div class="table-empty__text">Tutto incassato</div></td></tr>
                        <tr v-for="f in fatture.righe" :key="f.id" class="tr-clickable" @click="router.get(f.href)">
                            <td><b>{{ f.cliente }}</b><div class="muted">{{ f.numero }} · {{ euro(f.importo) }}</div></td>
                            <td style="text-align: right">
                                <span class="pill" :class="PILL[f.livello]"><span class="dot"></span>{{ f.bozza ? 'da emettere' : f.ritardo ? `${f.ritardo} gg di ritardo` : quando(f.giorni) }}</span>
                                <button v-if="f.ritardo" type="button" class="btn btn-light btn-sm" style="margin-left: .5rem" @click.stop="sollecito(f)">Sollecita</button>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <!-- 4. Spese in arrivo -->
            <div class="card card-clip">
                <div class="card-pad card-pad--flush">
                    <WidgetHeader title="Spese in arrivo" sub="Da pagare nei prossimi 30 giorni">
                        <template #action>
                            <Link :href="route('spese', { stato: 'da_pagare' })" class="btn btn-light btn-sm">Tutte <Icon name="arrowRight" :size="15" /></Link>
                        </template>
                    </WidgetHeader>
                </div>
                <table class="table">
                    <tbody>
                        <tr v-if="spese.righe.length === 0"><td class="table-empty"><div class="table-empty__text">Nessuna spesa in arrivo</div></td></tr>
                        <tr v-for="s in spese.righe" :key="s.id" class="tr-clickable" @click="router.get(s.href)">
                            <td><b>{{ s.descrizione }}</b><div class="muted">{{ s.fornitore }} · {{ euro(s.importo) }}</div></td>
                            <td style="text-align: right"><span class="pill" :class="PILL[s.livello]"><span class="dot"></span>{{ quando(s.giorni) }}</span></td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </AppLayout>
</template>
