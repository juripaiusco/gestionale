<script setup>
import { computed, nextTick, ref } from 'vue';
import { Head, Link, router } from '@inertiajs/vue3';
import { useToast } from '@plancia/vue';
import DashboardTimeline from '@/Components/Dashboard/DashboardTimeline.vue';
import Icon from '@/Components/Icon.vue';

const props = defineProps({
    oggi: { type: String, required: true },
    aggiornato: { type: String, required: true },
    preventiviDaFare: { type: Object, default: () => ({ righe: [], totale: 0, totaleImporto: 0 }) },
    preventiviDaConfermare: { type: Object, default: () => ({ righe: [], totale: 0, totaleImporto: 0 }) },
    progetti: { type: Object, required: true },
    scadenze: { type: Object, required: true },
    fatture: { type: Object, required: true },
    spese: { type: Object, required: true },
});

const BREAKEVEN = 0.75; // pareggio al 75% delle ore vendute
const toast = useToast();

const activeFilter = ref('all');
const sortKey = ref(null);
const sortDir = ref(null); // 'asc' | 'desc' | null
const selectedCode = ref(null);
const reloading = ref(false);

const rows = computed(() => props.progetti?.righe ?? []);
const hasPreventiviDaFare = computed(() => (props.preventiviDaFare?.totale ?? 0) > 0);
const hasPreventiviDaConfermare = computed(() => (props.preventiviDaConfermare?.totale ?? 0) > 0);
const hasProgetti = computed(() => rows.value.length > 0);
const hasFatture = computed(() => (props.fatture?.totale ?? 0) > 0);
const hasScadenze = computed(() => (props.scadenze?.totale ?? 0) > 0);
const hasSpese = computed(() => (props.spese?.totale ?? 0) > 0);
const hasOps = computed(() => hasScadenze.value || hasSpese.value);
const allClear = computed(
    () => !hasPreventiviDaFare.value && !hasPreventiviDaConfermare.value && !hasProgetti.value && !hasFatture.value && !hasOps.value,
);

const hasStaleQuotes = computed(() =>
    (props.preventiviDaConfermare?.righe ?? []).some((p) => p.livello === 'attenzione'),
);

function parseIso(str) {
    if (!str) {
        return null;
    }
    const [y, m, d] = str.split('-').map(Number);
    return new Date(y, m - 1, d);
}

const todayDate = computed(() => parseIso(props.oggi) || new Date());

const fmtShortDate = (isoStr) => {
    const d = parseIso(isoStr);
    return d ? d.toLocaleDateString('it-IT', { day: 'numeric', month: 'short' }) : '–';
};

const fmtHours = (n) => (n == null ? '–' : `${(Math.round(n * 10) / 10).toLocaleString('it-IT')} h`);
const intFmt = (n) => String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const fmtEur = (n) => (n == null ? '–' : `${n < 0 ? '−' : ''}${intFmt(n)} €`);
const fmtEurNum = (n) => `${n < 0 ? '−' : ''}${intFmt(n)}`;
const fmtHoursNum = (n) => (Math.round(n * 10) / 10).toLocaleString('it-IT');
const pl = (n, one, many) => `${n} ${n === 1 ? one : many}`;

const daysText = (n) => {
    if (n == null) {
        return '';
    }
    if (n < 0) {
        return `scaduta da ${-n} gg`;
    }
    if (n === 0) {
        return 'oggi';
    }
    if (n === 1) {
        return 'domani';
    }
    return `tra ${n} gg`;
};

const quandoOps = (giorni) => {
    if (giorni < 0) {
        return `scaduto da ${-giorni} gg`;
    }
    if (giorni === 0) {
        return 'oggi';
    }
    return `tra ${giorni} gg`;
};

const attesaText = (giorni) => {
    if (giorni <= 0) {
        return 'oggi';
    }
    if (giorni === 1) {
        return 'da 1 giorno';
    }
    return `da ${giorni} giorni`;
};

const isRisk = (p) => p.stato?.chiave === 'risk' || p.stato?.chiave === 'late';
const isPkg = (p) => ['pkg', 'renew', 'renew-x'].includes(p.stato?.chiave);
const isRenew = (p) => ['renew', 'renew-x'].includes(p.stato?.chiave);
const pctOf = (p) => (p.oreVendute ? (p.oreUsate / p.oreVendute) * 100 : 0);
const bandOf = (p) => {
    const r = pctOf(p) / 100;
    return r <= 0.5 ? 'ok' : r <= 0.75 ? 'warn' : 'over';
};

function calcMargin(p) {
    if (!p.oreVendute) {
        return null;
    }
    const hrs = BREAKEVEN * p.oreVendute - (p.oreUsate || 0);
    const eur = p.importo == null ? null : hrs * (p.importo / p.oreVendute);
    return { hrs, eur, cls: hrs < 0 ? 'loss' : hrs < 0.1 * p.oreVendute ? 'thin' : 'gain' };
}

function rowNote(p) {
    if (isRenew(p)) {
        const done = p.stato?.chiave === 'renew-x';
        return {
            txt: `${done ? 'Esaurito' : 'Da rinnovare'} · sentire il cliente`,
            cls: done ? 'loss' : 'thin',
        };
    }
    const m = calcMargin(p);
    if (!m) {
        return { txt: '', cls: '' };
    }
    const ee = m.eur == null ? '' : fmtEur(Math.abs(m.eur));
    const hh = fmtHours(Math.abs(m.hrs));
    const txt = m.cls === 'loss'
        ? `In perdita${ee ? ` di ${ee}` : ''} · ${hh} oltre`
        : `Margine${ee ? ` ${ee}` : ''} · ${hh} prima della perdita`;
    return { txt, cls: m.cls };
}

function marginTextClass(cls) {
    if (cls === 'loss') {
        return 'ui-text-danger is-loss';
    }
    if (cls === 'thin') {
        return 'ui-text-warning is-warn';
    }
    return 'ui-text-success';
}

function badgeVariant(chiave) {
    return {
        ok: 'success',
        soon: 'warning',
        risk: 'danger',
        late: 'danger',
        pkg: 'info',
        renew: 'warning',
        'renew-x': 'danger',
        none: null,
    }[chiave] ?? null;
}

function badgeSquare(chiave) {
    return chiave === 'late' || chiave === 'renew-x';
}

function progressTone(b) {
    return b === 'ok' ? 'success' : b === 'warn' ? 'warning' : 'danger';
}

function opsBadgeVariant(livello) {
    return { urgente: 'danger', attenzione: 'warning', ok: 'success', neutro: null }[livello] ?? null;
}

/* ---------- KPI superiori ---------- */
const updatedStamp = computed(() => {
    const d = new Date(props.aggiornato);
    if (Number.isNaN(d.getTime())) {
        return '';
    }
    return d.toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
});

const nextDelivery = computed(() => {
    const dated = rows.value.filter((p) => p.deadlineIso).slice().sort((a, b) => a.deadlineIso.localeCompare(b.deadlineIso));
    return dated[0] ?? null;
});

const nextUrgent = computed(() => Boolean(nextDelivery.value && nextDelivery.value.stato?.giorni <= 7));

const nextWhenLabel = computed(() => {
    const n = nextDelivery.value?.stato?.giorni;
    if (n == null) {
        return '';
    }
    if (n < 0) {
        return `scaduta da ${-n} ${n === -1 ? 'giorno' : 'giorni'}`;
    }
    if (n === 0) {
        return 'oggi';
    }
    if (n === 1) {
        return 'domani';
    }
    return `tra ${n} giorni`;
});

const nextWhenVariant = computed(() => {
    const n = nextDelivery.value?.stato?.giorni;
    if (n == null) {
        return null;
    }
    return n < 0 ? 'danger' : n <= 7 ? 'warning' : 'success';
});

const monthEnd = computed(() => new Date(todayDate.value.getFullYear(), todayDate.value.getMonth() + 1, 0));
const monthLabel = computed(() => `Entro fine ${monthEnd.value.toLocaleDateString('it-IT', { month: 'long' })}`);

const revenueProjects = computed(() => rows.value.filter((p) => p.tipoCodice === 'PRJ' && p.importo != null));
const totalRevenue = computed(() => revenueProjects.value.reduce((s, p) => s + p.importo, 0));

const monthProjects = computed(() =>
    revenueProjects.value.filter((p) => {
        const dl = parseIso(p.deadlineIso);
        return dl && dl <= monthEnd.value;
    }),
);
const monthRevenue = computed(() => monthProjects.value.reduce((s, p) => s + p.importo, 0));

const blockedProjects = computed(() => revenueProjects.value.filter(isRisk));
const blockedRevenue = computed(() => blockedProjects.value.reduce((s, p) => s + p.importo, 0));

/* ---------- Riepilogo 4 riquadri ---------- */
const counts = computed(() => {
    const c = {
        all: rows.value.length,
        risk: rows.value.filter(isRisk).length,
        soon: 0,
        ok: 0,
        pkg: rows.value.filter(isPkg).length,
        none: 0,
    };
    rows.value.forEach((p) => {
        const k = p.stato?.chiave;
        if (k in c && k !== 'risk' && k !== 'pkg') {
            c[k]++;
        }
    });
    return c;
});

const lateCount = computed(() => rows.value.filter((p) => p.stato?.chiave === 'late').length);
const renewCount = computed(() => rows.value.filter(isRenew).length);

const totalHoursLeft = computed(() => rows.value.reduce((s, p) => s + Math.max(p.oreResidue ?? 0, 0), 0));
const totalHoursSold = computed(() => rows.value.reduce((s, p) => s + (p.oreVendute ?? 0), 0));

const marginSummary = computed(() => {
    const ms = rows.value.map(calcMargin).filter((m) => m && m.eur != null);
    const total = ms.reduce((s, m) => s + m.eur, 0);
    const losses = ms.filter((m) => m.cls === 'loss');
    const lossSum = losses.reduce((s, m) => s + m.eur, 0);
    return { total, lossesCount: losses.length, lossSum };
});

// Sintesi operativa in ordine di priorità (preventivi da fare, progetti, fatture, scadenze, spese)
const urgentSummary = computed(() => {
    const parts = [];
    const nPrev = props.preventiviDaFare?.totale ?? 0;
    if (nPrev) {
        parts.push(pl(nPrev, 'preventivo da fare', 'preventivi da fare'));
    }
    const nPrj = (props.progetti?.righe ?? []).filter((r) => r.stato?.livello === 'urgente').length;
    if (nPrj) {
        parts.push(pl(nPrj, 'progetto scaduto o esaurito', 'progetti scaduti o esauriti'));
    }
    const nFat = props.fatture?.scadute ?? (props.fatture?.righe ?? []).filter((r) => r.livello === 'urgente').length;
    if (nFat) {
        parts.push(pl(nFat, 'fattura in ritardo', 'fatture in ritardo'));
    }
    const nScd = (props.scadenze?.righe ?? []).filter((r) => r.livello === 'urgente').length;
    if (nScd) {
        parts.push(pl(nScd, 'scadenza passata', 'scadenze passate'));
    }
    const nSpe = (props.spese?.righe ?? []).filter((r) => r.livello === 'urgente').length;
    if (nSpe) {
        parts.push(pl(nSpe, 'spesa scaduta', 'spese scadute'));
    }
    return parts.join(' · ');
});

const fattureAllHref = computed(() => {
    const scadute = props.fatture?.scadute ?? 0;
    const totale = props.fatture?.totale ?? 0;
    if (scadute > 0 && scadute === totale) {
        return route('fatture', { stato: 'scaduta' });
    }
    if (scadute === 0) {
        return route('fatture', { stato: 'da_incassare' });
    }
    return route('fatture');
});

const heroDishClass = computed(() => {
    if (lateCount.value > 0 || (props.fatture?.scadute ?? 0) > 0) {
        return 'is-danger';
    }
    if (hasPreventiviDaFare.value || counts.value.risk > 0) {
        return 'is-warning';
    }
    return 'is-success';
});

/* ---------- Filtri e ordinamento tabella ---------- */
const FILTER_OPTIONS = [
    { key: 'all', label: 'Tutti' },
    { key: 'risk', label: 'A rischio' },
    { key: 'soon', label: 'In scadenza' },
    { key: 'ok', label: 'In linea' },
    { key: 'pkg', label: 'Pacchetti a consumo' },
    { key: 'none', label: 'Senza deadline' },
];

const filteredRows = computed(() => {
    const f = activeFilter.value;
    const base = rows.value.filter((p) => {
        if (f === 'all') {
            return true;
        }
        if (f === 'risk') {
            return isRisk(p);
        }
        if (f === 'pkg') {
            return isPkg(p);
        }
        return p.stato?.chiave === f;
    });

    if (!sortKey.value || !sortDir.value) {
        return base;
    }

    const dir = sortDir.value === 'asc' ? 1 : -1;
    const key = sortKey.value;

    return base.slice().sort((a, b) => {
        if (key === 'client') {
            return (a.cliente || '').localeCompare(b.cliente || '', 'it') * dir;
        }
        let va;
        let vb;
        switch (key) {
            case 'prio':
                va = a.priorita ?? 999;
                vb = b.priorita ?? 999;
                break;
            case 'pct':
                va = pctOf(a);
                vb = pctOf(b);
                break;
            case 'left':
                va = a.oreResidue ?? -Infinity;
                vb = b.oreResidue ?? -Infinity;
                break;
            case 'amount':
                va = a.importo ?? -Infinity;
                vb = b.importo ?? -Infinity;
                break;
            case 'dl':
                va = a.deadlineIso ? parseIso(a.deadlineIso).getTime() : Infinity;
                vb = b.deadlineIso ? parseIso(b.deadlineIso).getTime() : Infinity;
                break;
            default:
                return 0;
        }
        if (va === vb) {
            return 0;
        }
        return (va < vb ? -1 : 1) * dir;
    });
});

const visibleRevenue = computed(() =>
    filteredRows.value
        .filter((p) => p.tipoCodice === 'PRJ')
        .reduce((s, p) => s + (p.importo ?? 0), 0),
);

function setFilter(key) {
    activeFilter.value = key;
    selectedCode.value = null;
}

function toggleSort(key) {
    if (sortKey.value !== key) {
        sortKey.value = key;
        sortDir.value = 'asc';
    } else if (sortDir.value === 'asc') {
        sortDir.value = 'desc';
    } else {
        sortKey.value = null;
        sortDir.value = null;
    }
}

function sortAria(key) {
    if (sortKey.value !== key || !sortDir.value) {
        return undefined;
    }
    return sortDir.value === 'asc' ? 'ascending' : 'descending';
}

function jumpToProject(code) {
    selectedCode.value = code;
    const visible = filteredRows.value.some((p) => p.codice === code);
    if (!visible) {
        activeFilter.value = 'all';
    }
    nextTick(() => {
        const el = document.querySelector(`[data-project-code="${CSS.escape(code)}"]`);
        if (el) {
            const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
            el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
        }
    });
}

function refreshData() {
    if (reloading.value) {
        return;
    }
    reloading.value = true;
    router.reload({
        only: ['oggi', 'aggiornato', 'preventiviDaFare', 'preventiviDaConfermare', 'progetti', 'scadenze', 'fatture', 'spese', 'shell'],
        preserveScroll: true,
        onSuccess: () => toast.show('Dati aggiornati.', { variant: 'success', timeout: 2400 }),
        onFinish: () => {
            reloading.value = false;
        },
    });
}

function sollecito(f) {
    const euro = Number(f.importo ?? 0).toLocaleString('it-IT', { style: 'currency', currency: 'EUR' });
    const oggetto = encodeURIComponent(`Sollecito pagamento fattura ${f.numero}`);
    const testo = encodeURIComponent(`Buongiorno,\nla fattura ${f.numero} di ${euro} risulta scaduta da ${f.ritardo} giorni. Potete verificare il pagamento?\n\nGrazie`);
    window.location.href = `mailto:${encodeURIComponent(f.email ?? '')}?subject=${oggetto}&body=${testo}`;
}
</script>

<template>
    <div class="page-view">
        <Head title="Dashboard" />

        <!-- Fascia EVA superiore -->
        <header class="dash-eva-header">
            <div class="ui-hazard ui-hazard-xs is-muted dash-eva-hazard" aria-hidden="true" />
            <div class="dash-top">
                <div class="dash-top-meta">
                    <div class="dash-eva-flag">
                        <span class="ui-dish" :class="heroDishClass" aria-hidden="true" />
                        <span class="ui-label">Plancia operativa</span>
                        <span class="ui-sec-index"><UiScramble text="OPS // DASHBOARD" /></span>
                    </div>
                    <h1 class="ui-h2">Priorità di oggi</h1>
                    <p class="ui-small ui-muted">
                        <template v-if="urgentSummary">Da guardare subito: {{ urgentSummary }}</template>
                        <template v-else>Nessuna criticità immediata</template>
                    </p>
                </div>
                <div class="dash-top-actions">
                    <span v-if="updatedStamp" class="dash-fresh" aria-live="polite">Aggiornato {{ updatedStamp }}</span>
                    <UiButton variant="ghost" size="sm" :loading="reloading" aria-label="Aggiorna dati" @click="refreshData">
                        Aggiorna
                    </UiButton>
                </div>
            </div>
        </header>

        <!-- Stato completamente pulito -->
        <section v-if="allClear" class="dash-section">
            <article class="ui-card ui-card-outline">
                <UiEmpty
                    title="Tutto in ordine"
                    text="Nessun preventivo pendente, progetto aperto, fattura da incassare o scadenza nei prossimi 30 giorni."
                >
                    <UiButton :as="Link" :href="route('preventivi.create')" variant="primary" size="sm">Nuovo preventivo</UiButton>
                </UiEmpty>
            </article>
        </section>

        <!-- ===================================================== 01. PREVENTIVI DA FARE -->
        <section v-if="hasPreventiviDaFare" class="dash-section dash-priority-sec" aria-labelledby="h-prev-fare">
            <div class="ui-sec-head dash-eva-sec-head">
                <span class="dash-eva-sec-id">
                    <span class="ui-dish is-warning" aria-hidden="true" />
                    <span class="ui-label">Priorità 01 · Preventivi da fare</span>
                </span>
                <span class="ui-sec-index"><UiScramble text="OPS // 01" /></span>
            </div>

            <article class="ui-card ui-card-sm is-alert dash-priority-card">
                <div class="ui-hazard ui-hazard-xs is-muted" aria-hidden="true" />
                <div class="dash-ops-head">
                    <div>
                        <h2 id="h-prev-fare" class="ui-h3">
                            {{ pl(preventiviDaFare.totale, 'preventivo da completare', 'preventivi da completare') }}
                        </h2>
                        <p class="ui-small ui-muted">
                            In bozza · valore stimato <strong class="ui-num ui-text-fg">{{ fmtEur(preventiviDaFare.totaleImporto) }}</strong>
                        </p>
                    </div>
                    <div class="dash-ops-actions">
                        <UiButton :as="Link" :href="route('preventivi.create')" variant="primary" size="sm">Nuovo</UiButton>
                        <UiButton :as="Link" :href="route('preventivi', { stato: 'bozza' })" variant="ghost" size="sm" arrow>Tutti</UiButton>
                    </div>
                </div>

                <ul class="ui-list dash-ops-list">
                    <li
                        v-for="p in preventiviDaFare.righe"
                        :key="p.id"
                        class="ui-list-item is-action dash-ops-item"
                        @click="router.get(p.href)"
                    >
                        <div class="dash-ops-item-main">
                            <div class="dash-ops-item-title">{{ p.cliente || p.numero }}</div>
                            <div class="dash-ops-item-sub">
                                <UiBadge code class="dash-inline-code">{{ p.numero }}</UiBadge>
                                <span v-if="p.oggetto">{{ p.oggetto }}</span>
                            </div>
                        </div>
                        <div class="dash-ops-item-end is-stacked">
                            <span class="dash-ops-amount ui-num">{{ fmtEur(p.importo) }}</span>
                            <UiBadge :variant="opsBadgeVariant(p.livello)" dot :square="p.livello === 'urgente'">
                                in bozza {{ attesaText(p.giorni) }}
                            </UiBadge>
                        </div>
                    </li>
                </ul>
            </article>
        </section>

        <!-- ===================================================== 02. PREVENTIVI DA CONFERMARE -->
        <section v-if="hasPreventiviDaConfermare" class="dash-section dash-priority-sec" aria-labelledby="h-prev-conf">
            <div class="ui-sec-head dash-eva-sec-head">
                <span class="dash-eva-sec-id">
                    <span class="ui-dish" :class="hasStaleQuotes ? 'is-warning' : 'is-signal'" aria-hidden="true" />
                    <span class="ui-label">Priorità 02 · Preventivi da confermare</span>
                </span>
                <span class="ui-sec-index"><UiScramble text="OPS // 02" /></span>
            </div>

            <article class="ui-card ui-card-sm dash-priority-card" :class="hasStaleQuotes ? 'is-alert' : 'ui-card-outline'">
                <div class="dash-ops-head">
                    <div>
                        <h2 id="h-prev-conf" class="ui-h3">
                            {{ pl(preventiviDaConfermare.totale, 'preventivo inviato in attesa', 'preventivi inviati in attesa') }}
                        </h2>
                        <p class="ui-small ui-muted">
                            In attesa risposta cliente · totale <strong class="ui-num ui-text-fg">{{ fmtEur(preventiviDaConfermare.totaleImporto) }}</strong>
                        </p>
                    </div>
                    <UiButton :as="Link" :href="route('preventivi', { stato: 'inviato' })" variant="ghost" size="sm" arrow>Tutti</UiButton>
                </div>

                <ul class="ui-list dash-ops-list">
                    <li
                        v-for="p in preventiviDaConfermare.righe"
                        :key="p.id"
                        class="ui-list-item is-action dash-ops-item"
                        @click="router.get(p.href)"
                    >
                        <div class="dash-ops-item-main">
                            <div class="dash-ops-item-title">{{ p.cliente || p.numero }}</div>
                            <div class="dash-ops-item-sub">
                                <UiBadge code class="dash-inline-code">{{ p.numero }}</UiBadge>
                                <span v-if="p.oggetto">{{ p.oggetto }}</span>
                            </div>
                        </div>
                        <div class="dash-ops-item-end is-stacked">
                            <span class="dash-ops-amount ui-num">{{ fmtEur(p.importo) }}</span>
                            <UiBadge :variant="opsBadgeVariant(p.livello)" dot>
                                inviato {{ attesaText(p.giorniAttesa) }}
                            </UiBadge>
                        </div>
                    </li>
                </ul>
            </article>
        </section>

        <!-- ===================================================== 03. PROGETTI APERTI -->
        <section v-if="hasProgetti" id="progetti" class="dash-section dash-projects-wrap" aria-labelledby="h-progetti">
            <div class="ui-sec-head dash-eva-sec-head">
                <span class="dash-eva-sec-id">
                    <span class="ui-dish" :class="counts.risk > 0 ? 'is-danger' : 'is-success'" aria-hidden="true" />
                    <span id="h-progetti" class="ui-label">Priorità 03 · Progetti aperti</span>
                </span>
                <span class="ui-sec-index"><UiScramble text="OPS // 03" /></span>
            </div>

            <!-- 3.1 KPI superiori (piatte di default, rilievo .is-alert solo se critiche) -->
            <section class="dash-hdr" aria-label="Prossima consegna e fatturato">
                <article class="ui-card ui-card-sm dash-kpi-card dash-next-card" :class="{ 'is-alert': nextUrgent }">
                    <div class="ui-kpi">
                        <div class="dash-next-top">
                            <span class="ui-label">Prossima consegna</span>
                            <UiBadge
                                v-if="nextDelivery"
                                :variant="nextWhenVariant"
                                dot
                                :square="nextDelivery.stato.giorni < 0"
                            >
                                {{ nextWhenLabel }}
                            </UiBadge>
                        </div>
                        <b class="dash-next-client">{{ nextDelivery ? (nextDelivery.cliente || nextDelivery.codice) : 'Nessuna deadline' }}</b>
                        <span class="ui-small ui-muted ui-num">
                            <template v-if="nextDelivery">
                                {{ fmtShortDate(nextDelivery.deadlineIso) }} · {{ fmtHours(nextDelivery.oreResidue) }} da fare
                            </template>
                            <template v-else>Inseriscile nella scheda Contenitori</template>
                        </span>
                        <div class="ui-kpi-scale" aria-hidden="true" />
                    </div>
                </article>

                <article class="ui-card ui-card-sm dash-kpi-card dash-total-card">
                    <div class="ui-kpi">
                        <span class="ui-label">Fatturato da sbloccare</span>
                        <span class="ui-stat-value ui-stat-value-sm dash-stat-num">
                            <UiCountUp :value="Math.round(totalRevenue)" /><small>€</small>
                        </span>
                        <span class="ui-small ui-muted">chiudendo {{ pl(revenueProjects.length, 'progetto aperto', 'progetti aperti') }}</span>
                        <div class="ui-kpi-scale" aria-hidden="true" />
                    </div>
                </article>

                <article class="ui-card ui-card-sm dash-kpi-card">
                    <div class="ui-kpi">
                        <span class="ui-label">{{ monthLabel }}</span>
                        <span class="ui-stat-value ui-stat-value-sm dash-stat-num">
                            <UiCountUp :value="Math.round(monthRevenue)" /><small>€</small>
                        </span>
                        <span class="ui-small ui-muted">{{ pl(monthProjects.length, 'progetto', 'progetti') }} con deadline nel mese</span>
                        <div class="ui-kpi-scale" aria-hidden="true" />
                    </div>
                </article>

                <article class="ui-card ui-card-sm dash-kpi-card" :class="{ 'is-alert': blockedRevenue > 0 }">
                    <div class="ui-kpi">
                        <span class="ui-label">Bloccato</span>
                        <span class="ui-stat-value ui-stat-value-sm dash-stat-num" :class="{ 'ui-text-danger': blockedRevenue > 0 }">
                            <UiCountUp :value="Math.round(blockedRevenue)" /><small>€</small>
                        </span>
                        <span class="ui-small ui-muted">{{ pl(blockedProjects.length, 'progetto', 'progetti') }} a rischio o scaduti</span>
                        <div class="ui-kpi-scale" aria-hidden="true" />
                    </div>
                </article>
            </section>

            <!-- 3.2 Timeline ECharts -->
            <section class="dash-subsec" aria-labelledby="h-tl">
                <header class="dash-sec-bar">
                    <h2 id="h-tl" class="ui-h3">Timeline</h2>
                    <ul class="dash-legend" aria-label="Legenda consumo ore" data-ui-wake-scroll>
                        <li><i class="dash-sw-ok" aria-hidden="true" />ore usate fino al 50%</li>
                        <li><i class="dash-sw-warn" aria-hidden="true" />fino al 75%</li>
                        <li><i class="dash-sw-over" aria-hidden="true" />oltre</li>
                        <li><i class="dash-sw-rest" aria-hidden="true" />ore residue</li>
                    </ul>
                </header>
                <DashboardTimeline :projects="rows" :today-iso="oggi" @select="jumpToProject" />
            </section>

            <!-- 3.3 Riepilogo (4 riquadri: incassati di default, rilievo .is-alert solo se critici) -->
            <section class="dash-subsec dash-sum-grid" aria-label="Riepilogo">
                <article class="ui-card ui-card-sm ui-card-inset dash-sum-tile">
                    <div class="ui-kpi">
                        <span class="ui-label">Progetti attivi</span>
                        <span class="ui-stat-value ui-stat-value-sm dash-stat-num"><UiCountUp :value="rows.length" /></span>
                        <span class="ui-small ui-muted">
                            {{ counts.ok }} in linea, {{ counts.soon }} in scadenza{{ renewCount ? `, ${renewCount} da rinnovare` : '' }}
                        </span>
                    </div>
                </article>

                <article
                    class="ui-card ui-card-sm dash-sum-tile"
                    :class="counts.risk > 0 ? 'is-alert' : 'ui-card-inset'"
                >
                    <div class="ui-kpi">
                        <span class="ui-label">A rischio o scaduti</span>
                        <span class="ui-stat-value ui-stat-value-sm dash-stat-num" :class="{ 'ui-text-danger': counts.risk > 0 }">
                            <UiCountUp :value="counts.risk" />
                        </span>
                        <span class="ui-small ui-muted">
                            {{ lateCount ? `di cui ${pl(lateCount, 'scaduto', 'scaduti')}` : 'nessuno scaduto' }}
                        </span>
                    </div>
                </article>

                <article class="ui-card ui-card-sm ui-card-inset dash-sum-tile">
                    <div class="ui-kpi">
                        <span class="ui-label">Ore residue</span>
                        <span class="ui-stat-value ui-stat-value-sm dash-stat-num">
                            <span>{{ fmtHoursNum(totalHoursLeft) }}</span><small>h</small>
                        </span>
                        <span class="ui-small ui-muted">su {{ fmtHours(totalHoursSold) }} vendute</span>
                    </div>
                </article>

                <article
                    class="ui-card ui-card-sm dash-sum-tile"
                    :class="marginSummary.total < 0 ? 'is-alert' : 'ui-card-inset'"
                >
                    <div class="ui-kpi">
                        <span class="ui-label">Margine disponibile</span>
                        <span
                            class="ui-stat-value ui-stat-value-sm dash-stat-num"
                            :class="marginSummary.total < 0 ? 'ui-text-danger' : 'ui-text-success'"
                        >
                            <span>{{ fmtEurNum(marginSummary.total) }}</span><small>€</small>
                        </span>
                        <span class="ui-small ui-muted">
                            {{ marginSummary.lossesCount ? `${marginSummary.lossesCount} in perdita (${fmtEur(marginSummary.lossSum)})` : 'nessun progetto in perdita' }}
                        </span>
                    </div>
                </article>
            </section>

            <!-- 3.4 Elenco Progetti per priorità -->
            <section class="dash-subsec" aria-labelledby="h-list">
                <header class="dash-sec-bar">
                    <h2 id="h-list" class="ui-h3">Progetti per priorità</h2>
                    <div class="ui-segmented ui-segmented-sm dash-filters" role="group" aria-label="Filtra per stato">
                        <button
                            v-for="opt in FILTER_OPTIONS"
                            :key="opt.key"
                            type="button"
                            :class="{ 'is-active': activeFilter === opt.key }"
                            :aria-pressed="String(activeFilter === opt.key)"
                            @click="setFilter(opt.key)"
                        >
                            {{ opt.label }}<span class="ui-badge">{{ counts[opt.key] }}</span>
                        </button>
                    </div>
                </header>

                <div class="dash-table-body">
                    <div class="ui-table-wrap">
                        <table class="ui-table ui-table-hover dash-tbl">
                            <thead>
                                <tr>
                                    <th scope="col" :aria-sort="sortAria('prio')">
                                        <button type="button" class="ui-sort" :class="{ 'is-asc': sortKey === 'prio' && sortDir === 'asc', 'is-desc': sortKey === 'prio' && sortDir === 'desc' }" @click="toggleSort('prio')">Prio</button>
                                    </th>
                                    <th scope="col" :aria-sort="sortAria('client')">
                                        <button type="button" class="ui-sort" :class="{ 'is-asc': sortKey === 'client' && sortDir === 'asc', 'is-desc': sortKey === 'client' && sortDir === 'desc' }" @click="toggleSort('client')">Cliente</button>
                                    </th>
                                    <th scope="col" :aria-sort="sortAria('pct')">
                                        <button type="button" class="ui-sort" :class="{ 'is-asc': sortKey === 'pct' && sortDir === 'asc', 'is-desc': sortKey === 'pct' && sortDir === 'desc' }" @click="toggleSort('pct')">Ore usate</button>
                                    </th>
                                    <th scope="col" class="is-num" :aria-sort="sortAria('left')">
                                        <button type="button" class="ui-sort" :class="{ 'is-asc': sortKey === 'left' && sortDir === 'asc', 'is-desc': sortKey === 'left' && sortDir === 'desc' }" @click="toggleSort('left')">Residue / disp.</button>
                                    </th>
                                    <th scope="col" class="is-num" :aria-sort="sortAria('amount')">
                                        <button type="button" class="ui-sort" :class="{ 'is-asc': sortKey === 'amount' && sortDir === 'asc', 'is-desc': sortKey === 'amount' && sortDir === 'desc' }" @click="toggleSort('amount')">Importo</button>
                                    </th>
                                    <th scope="col" class="is-num" :aria-sort="sortAria('dl')">
                                        <button type="button" class="ui-sort" :class="{ 'is-asc': sortKey === 'dl' && sortDir === 'asc', 'is-desc': sortKey === 'dl' && sortDir === 'desc' }" @click="toggleSort('dl')">Deadline</button>
                                    </th>
                                    <th scope="col">Stato</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr
                                    v-for="p in filteredRows"
                                    :key="p.id"
                                    :data-project-code="p.codice"
                                    :aria-selected="selectedCode === p.codice ? 'true' : undefined"
                                    @click="router.get(p.href)"
                                >
                                    <td class="c-prio">
                                        <UiBadge v-if="p.priorita" class="ui-num">P{{ p.priorita }}</UiBadge>
                                        <span v-else class="ui-subtle">—</span>
                                    </td>
                                    <td class="c-name">
                                        <div class="is-strong">{{ p.cliente ?? '—' }}</div>
                                        <div v-if="p.descrizione" class="ui-small ui-muted">{{ p.descrizione }}</div>
                                        <div class="dash-meta">
                                            <UiBadge code>{{ p.codice }}</UiBadge>
                                            <span>{{ [p.tipo, p.padre ? `dentro ${p.padre}` : ''].filter(Boolean).join(' · ') }}</span>
                                        </div>
                                    </td>
                                    <td class="c-ore" data-l="Ore usate">
                                        <div class="ui-num">
                                            {{ fmtHours(p.oreUsate) }}
                                            <span class="ui-small ui-muted">di {{ fmtHours(p.oreVendute) }} · {{ Math.round(pctOf(p)) }}%</span>
                                        </div>
                                        <UiProgress
                                            class="dash-prog"
                                            :class="{ 'is-zero': pctOf(p) <= 0 }"
                                            size="sm"
                                            :value="Math.min(100, Math.max(0, pctOf(p)))"
                                            :variant="progressTone(bandOf(p))"
                                            :aria-label="`Ore usate, ${p.cliente || p.codice}`"
                                        />
                                        <div v-if="rowNote(p).txt" class="dash-mg" :class="marginTextClass(rowNote(p).cls)">
                                            {{ rowNote(p).txt }}
                                        </div>
                                    </td>
                                    <td class="c-res is-num" data-l="Residue / disp.">
                                        {{ fmtHours(p.oreResidue) }}
                                        <span class="ui-small ui-muted">/ {{ p.oreDisponibili == null ? '–' : fmtHours(p.oreDisponibili) }}</span>
                                    </td>
                                    <td class="c-imp is-num" data-l="Importo">
                                        {{ fmtEur(p.importo) }}
                                        <div v-if="p.tipoCodice !== 'PRJ' && p.importo != null" class="ui-small ui-muted">non a consegna</div>
                                    </td>
                                    <td class="c-dl is-num" data-l="Deadline">
                                        <template v-if="p.deadlineIso">
                                            {{ fmtShortDate(p.deadlineIso) }}
                                            <div class="ui-small" :class="p.stato.giorni < 0 ? 'ui-text-danger ui-fw-500' : 'ui-muted'">
                                                {{ daysText(p.stato.giorni) }}
                                            </div>
                                        </template>
                                        <span v-else class="ui-small ui-muted">{{ isPkg(p) ? 'a consumo' : 'da inserire' }}</span>
                                    </td>
                                    <td class="c-st">
                                        <UiBadge :variant="badgeVariant(p.stato.chiave)" dot :square="badgeSquare(p.stato.chiave)">
                                            {{ p.stato.etichetta }}
                                        </UiBadge>
                                    </td>
                                </tr>
                                <tr v-if="!filteredRows.length" class="dash-empty-row">
                                    <td colspan="7">
                                        <UiEmpty
                                            title="Nulla da segnalare"
                                            text="Nessun progetto con questo stato."
                                        >
                                            <UiButton variant="soft" size="sm" @click="setFilter('all')">Mostra tutti</UiButton>
                                        </UiEmpty>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                <footer class="dash-foot">
                    <span class="ui-small ui-muted">
                        Priorità, deadline e importi si cambiano nella scheda Contenitori. Margine: pareggio al 75% delle ore vendute. Pacchetti ore senza deadline: da rinnovare dal 75% delle ore usate.
                    </span>
                    <span class="ui-small ui-fw-600 ui-text-fg ui-num ui-nowrap">
                        Da sbloccare in questa vista: {{ fmtEur(visibleRevenue) }}
                    </span>
                </footer>
            </section>
        </section>

        <!-- ===================================================== 04. FATTURE DA INCASSARE -->
        <section v-if="hasFatture" class="dash-section dash-priority-sec" aria-labelledby="h-fatture">
            <div class="ui-sec-head dash-eva-sec-head">
                <span class="dash-eva-sec-id">
                    <span class="ui-dish" :class="(fatture.scadute ?? 0) > 0 ? 'is-danger' : 'is-warning'" aria-hidden="true" />
                    <span class="ui-label">Priorità 04 · Fatture da incassare</span>
                </span>
                <span class="ui-sec-index"><UiScramble text="OPS // 04" /></span>
            </div>

            <article class="ui-card ui-card-sm dash-priority-card" :class="(fatture.scadute ?? 0) > 0 ? 'is-alert' : 'ui-card-outline'">
                <div class="dash-ops-head">
                    <div>
                        <h2 id="h-fatture" class="ui-h3">
                            {{ pl(fatture.totale, 'fattura da incassare', 'fatture da incassare') }}
                        </h2>
                        <p class="ui-small ui-muted">
                            Totale <strong class="ui-num ui-text-fg">{{ fmtEur(fatture.totaleImporto ?? 0) }}</strong>
                            <template v-if="fatture.scadute">
                                · <span class="ui-text-danger ui-fw-600">{{ pl(fatture.scadute, 'scaduta', 'scadute') }}</span>
                            </template>
                        </p>
                    </div>
                    <UiButton :as="Link" :href="fattureAllHref" variant="ghost" size="sm" arrow>Tutte</UiButton>
                </div>

                <ul class="ui-list dash-ops-list">
                    <li
                        v-for="f in fatture.righe"
                        :key="f.id"
                        class="ui-list-item is-action dash-ops-item"
                        @click="router.get(f.href)"
                    >
                        <div class="dash-ops-item-main">
                            <div class="dash-ops-item-title">{{ f.cliente }}</div>
                            <div class="dash-ops-item-sub">
                                <UiBadge code class="dash-inline-code">{{ f.numero }}</UiBadge>
                                <span>scad. {{ f.data }}</span>
                            </div>
                        </div>
                        <div class="dash-ops-item-end is-stacked">
                            <span class="dash-ops-amount ui-num">{{ fmtEur(f.importo) }}</span>
                            <UiBadge :variant="opsBadgeVariant(f.livello)" dot :square="Boolean(f.ritardo)">
                                {{ f.bozza ? 'da emettere' : f.ritardo ? `${f.ritardo} gg ritardo` : quandoOps(f.giorni) }}
                            </UiBadge>
                        </div>
                        <UiButton
                            v-if="f.ritardo"
                            variant="ghost"
                            icon
                            size="sm"
                            title="Sollecita via email"
                            :aria-label="`Sollecita ${f.cliente}, fattura ${f.numero}`"
                            @click.stop="sollecito(f)"
                        >
                            <Icon name="send" :size="15" />
                        </UiButton>
                        <span v-else class="dash-ops-slot" aria-hidden="true" />
                    </li>
                </ul>
            </article>
        </section>

        <!-- ===================================================== 05. SCADENZE E SPESE (solo se presenti) -->
        <section v-if="hasOps" class="dash-section" aria-labelledby="h-ops">
            <div class="ui-sec-head dash-eva-sec-head">
                <span class="dash-eva-sec-id">
                    <span class="ui-dish is-signal" aria-hidden="true" />
                    <span id="h-ops" class="ui-label">Scadenze e spese · prossimi 30 giorni</span>
                </span>
                <span class="ui-sec-index"><UiScramble text="OPS // 05" /></span>
            </div>

            <div class="dash-ops-grid" :class="{ 'is-single': !(hasScadenze && hasSpese) }">
                <!-- Scadenze -->
                <article v-if="hasScadenze" class="ui-card ui-card-sm ui-card-outline dash-ops-card">
                    <div class="dash-ops-head">
                        <div>
                            <h3 class="ui-h4">Scadenze</h3>
                            <p class="ui-small ui-muted">Servizi e rinnovi</p>
                        </div>
                        <UiButton :as="Link" :href="route('scadenze', { stato: 'attive' })" variant="ghost" size="sm" arrow>Tutte</UiButton>
                    </div>
                    <ul class="ui-list dash-ops-list">
                        <li
                            v-for="s in scadenze.righe"
                            :key="s.id"
                            class="ui-list-item is-action dash-ops-item"
                            @click="router.get(s.href)"
                        >
                            <div class="dash-ops-item-main">
                                <div class="dash-ops-item-title">{{ s.descrizione }}</div>
                                <div class="dash-ops-item-sub">{{ s.cliente }}</div>
                            </div>
                            <div class="dash-ops-item-end">
                                <UiBadge :variant="opsBadgeVariant(s.livello)" dot :square="s.giorni < 0">{{ quandoOps(s.giorni) }}</UiBadge>
                            </div>
                        </li>
                    </ul>
                </article>

                <!-- Spese in arrivo -->
                <article v-if="hasSpese" class="ui-card ui-card-sm ui-card-outline dash-ops-card">
                    <div class="dash-ops-head">
                        <div>
                            <h3 class="ui-h4">Spese in arrivo</h3>
                            <p class="ui-small ui-muted">Da pagare entro 30 giorni</p>
                        </div>
                        <UiButton :as="Link" :href="route('spese', { stato: 'da_pagare' })" variant="ghost" size="sm" arrow>Tutte</UiButton>
                    </div>
                    <ul class="ui-list dash-ops-list">
                        <li
                            v-for="s in spese.righe"
                            :key="s.id"
                            class="ui-list-item is-action dash-ops-item"
                            @click="router.get(s.href)"
                        >
                            <div class="dash-ops-item-main">
                                <div class="dash-ops-item-title">{{ s.descrizione }}</div>
                                <div class="dash-ops-item-sub">{{ s.fornitore }}</div>
                            </div>
                            <div class="dash-ops-item-end is-stacked">
                                <span class="dash-ops-amount ui-num">{{ fmtEur(s.importo) }}</span>
                                <UiBadge :variant="opsBadgeVariant(s.livello)" dot :square="s.giorni < 0">{{ quandoOps(s.giorni) }}</UiBadge>
                            </div>
                        </li>
                    </ul>
                </article>
            </div>
        </section>
    </div>
</template>
