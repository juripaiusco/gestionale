<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import EChart from '@/Components/UI/EChart.vue';

const props = defineProps({
    projects: { type: Array, required: true },
    todayIso: { type: String, required: true },
});

const emit = defineEmits(['select']);

const RENEW_THRESHOLD = 0.75;
const BREAKEVEN = 0.75;
const DAY_MS = 86_400_000;
const ROW_H = 38;

const containerRef = ref(null);
const containerWidth = ref(960);
const themeTick = ref(0);
let widthObserver = null;

onMounted(() => {
    if (containerRef.value && typeof ResizeObserver !== 'undefined') {
        containerWidth.value = containerRef.value.clientWidth || 960;
        widthObserver = new ResizeObserver(([entry]) => {
            if (entry?.contentRect?.width) {
                containerWidth.value = entry.contentRect.width;
            }
        });
        widthObserver.observe(containerRef.value);
    }
});

onBeforeUnmount(() => {
    widthObserver?.disconnect();
});

const narrow = computed(() => containerWidth.value < 620);

function parseIso(str) {
    if (!str) {
        return null;
    }
    const [y, m, d] = str.split('-').map(Number);
    return new Date(y, m - 1, d);
}

function fmtShortDate(d) {
    return d ? d.toLocaleDateString('it-IT', { day: 'numeric', month: 'short' }) : '–';
}

function fmtHours(n) {
    return n == null ? '–' : `${(Math.round(n * 10) / 10).toLocaleString('it-IT')} h`;
}

function fmtEur(n) {
    if (n == null) {
        return '–';
    }
    const intStr = String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return `${n < 0 ? '−' : ''}${intStr} €`;
}

function daysText(n) {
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
}

function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function pctOf(p) {
    return p.oreVendute ? (p.oreUsate / p.oreVendute) * 100 : 0;
}

function bandOf(p) {
    const r = pctOf(p) / 100;
    return r <= 0.5 ? 'ok' : r <= 0.75 ? 'warn' : 'over';
}

function isPkg(p) {
    return ['pkg', 'renew', 'renew-x'].includes(p.stato?.chiave);
}

function isRenew(p) {
    return ['renew', 'renew-x'].includes(p.stato?.chiave);
}

function calcMargin(p) {
    if (!p.oreVendute) {
        return null;
    }
    const hrs = BREAKEVEN * p.oreVendute - (p.oreUsate || 0);
    const eur = p.importo == null ? null : hrs * (p.importo / p.oreVendute);
    return { hrs, eur, cls: hrs < 0 ? 'loss' : hrs < 0.1 * p.oreVendute ? 'thin' : 'gain' };
}

/* Etichetta sotto al nome: breve in timeline, con le ore nel tooltip */
function subLabel(p, short) {
    if (isRenew(p)) {
        const done = p.stato?.chiave === 'renew-x';
        return {
            txt: (done ? 'Esaurito' : 'Da rinnovare') + (short ? '' : ', sentire il cliente'),
            cls: done ? 'loss' : 'thin',
        };
    }
    const m = calcMargin(p);
    if (!m) {
        return { txt: '', cls: '' };
    }
    const hh = fmtHours(Math.abs(m.hrs));
    const value = m.eur == null ? hh : fmtEur(Math.abs(m.eur));
    const txt = m.cls === 'loss'
        ? `In perdita di ${value}${short ? '' : `, ${hh} oltre`}`
        : `Margine ${value}${short ? '' : `, ${hh} prima della perdita`}`;
    return { txt, cls: m.cls };
}

function truncate(str, max) {
    if (!str || str.length <= max) {
        return str || '';
    }
    return `${str.slice(0, Math.max(1, max - 1)).trimEnd()}…`;
}

function resolveCssColor(hostEl, expr, fallback) {
    const probe = document.createElement('span');
    probe.style.color = expr;
    probe.style.display = 'none';
    hostEl.appendChild(probe);
    const resolved = getComputedStyle(probe).color;
    probe.remove();
    return resolved || fallback;
}

function readPalette() {
    // Dipendenza reattiva per il cambio tema chiaro/scuro
    void themeTick.value;
    if (typeof window === 'undefined' || typeof document === 'undefined') {
        return {
            bg: '#eae6df',
            fg: '#171513',
            fg2: '#322e2a',
            muted: '#59534b',
            subtle: '#645d54',
            line: 'rgba(45, 38, 28, .12)',
            track: '#d5d0c7',
            weekend: 'rgba(45, 38, 28, .035)',
            success: '#336348',
            warning: '#8a5710',
            danger: '#a82030',
            font: '"IBM Plex Sans", system-ui, sans-serif',
        };
    }
    const el = containerRef.value || document.body || document.documentElement;
    const cs = getComputedStyle(el);
    const dark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
    const color = (v, fb) => resolveCssColor(el, `var(${v})`, fb);

    return {
        bg: color('--ui-bg', dark ? '#1b1a18' : '#eae6df'),
        fg: color('--ui-fg', dark ? '#f3efe8' : '#171513'),
        fg2: color('--ui-fg-2', dark ? '#dad4ca' : '#322e2a'),
        muted: color('--ui-fg-muted', dark ? '#a69f95' : '#59534b'),
        subtle: color('--ui-fg-subtle', dark ? '#948d83' : '#645d54'),
        line: color('--ui-line', dark ? 'rgba(255, 246, 232, .09)' : 'rgba(45, 38, 28, .12)'),
        track: dark ? '#2f2c27' : '#d6d0c6',
        weekend: dark ? 'rgba(255, 246, 232, .028)' : 'rgba(45, 38, 28, .035)',
        success: color('--ui-success', dark ? '#6eb58c' : '#336348'),
        warning: color('--ui-warning', dark ? '#e3a83b' : '#8a5710'),
        danger: color('--ui-danger', dark ? '#f06e7c' : '#a82030'),
        font: cs.getPropertyValue('--ui-font').trim() || '"IBM Plex Sans", system-ui, sans-serif',
    };
}

const datedProjects = computed(() =>
    props.projects
        .filter((p) => p.deadlineIso)
        .slice()
        .sort((a, b) => a.deadlineIso.localeCompare(b.deadlineIso)),
);

const packageProjects = computed(() => props.projects.filter(isPkg));

const hasAny = computed(() => datedProjects.value.length > 0 || packageProjects.value.length > 0);

function badgeClass(chiave) {
    return {
        ok: 'ui-badge-success',
        soon: 'ui-badge-warning',
        risk: 'ui-badge-danger',
        late: 'ui-badge-danger is-square',
        pkg: 'ui-badge-info',
        renew: 'ui-badge-warning',
        'renew-x': 'ui-badge-danger is-square',
        none: '',
    }[chiave] || '';
}

function tooltipHtml(p) {
    const sub = subLabel(p, false);
    const pct = Math.round(pctOf(p));
    const dlDate = parseIso(p.deadlineIso);
    const dlLabel = dlDate
        ? `${fmtShortDate(dlDate)} · ${esc(daysText(p.stato?.giorni))}`
        : isPkg(p) ? 'nessuna, a consumo' : 'da inserire';
    const subColorClass = sub.cls === 'loss' ? 'ui-text-danger' : sub.cls === 'thin' ? 'ui-text-warning' : 'ui-text-success';

    return `
        <div class="dash-tip">
            <div class="dash-tip-title">${esc(p.cliente || '—')}</div>
            ${p.descrizione ? `<div class="dash-tip-desc">${esc(p.descrizione)}</div>` : ''}
            <div class="dash-tip-badge">
                <span class="ui-badge ui-badge-dot ${badgeClass(p.stato?.chiave)}">${esc(p.stato?.etichetta)}</span>
                <span class="ui-badge ui-badge-code">${esc(p.codice)}</span>
            </div>
            <dl class="dash-tip-dl ui-num">
                <dt>Ore usate</dt><dd>${fmtHours(p.oreUsate)} di ${fmtHours(p.oreVendute)} (${pct}%)</dd>
                <dt>Residue</dt><dd>${fmtHours(p.oreResidue)} · disp. ${p.oreDisponibili == null ? '–' : fmtHours(p.oreDisponibili)}</dd>
                <dt>Importo</dt><dd>${fmtEur(p.importo)}</dd>
                ${sub.txt ? `<dt>${isRenew(p) ? 'Rinnovo' : 'Margine'}</dt><dd class="${subColorClass}">${esc(sub.txt)}</dd>` : ''}
                <dt>Deadline</dt><dd>${dlLabel}</dd>
            </dl>
        </div>
    `;
}

/**
 * Date dell'asse: 1 e 16 del mese; se lo spazio non basta solo il primo, poi un mese ogni n.
 */
function dateTicks(minDate, maxDate, plotWidth) {
    const monthWidth = (plotWidth / ((maxDate - minDate) / DAY_MS)) * 30;
    const minGap = 52;
    const days = monthWidth / 2 >= minGap ? [1, 16] : [1];
    const step = Math.max(1, Math.ceil(minGap / monthWidth));
    const ticks = [];
    for (let m = new Date(minDate.getFullYear(), minDate.getMonth(), 1); m <= maxDate; m.setMonth(m.getMonth() + step)) {
        for (const day of days) {
            const t = new Date(m.getFullYear(), m.getMonth(), day).getTime();
            if (t >= minDate.getTime() && t <= maxDate.getTime()) {
                ticks.push(t);
            }
        }
    }
    return ticks;
}

const datedHeight = computed(() => Math.max(120, 44 + datedProjects.value.length * ROW_H + 30));
const packageHeight = computed(() => Math.max(90, 16 + packageProjects.value.length * ROW_H));

const datedOption = computed(() => {
    const list = datedProjects.value;
    if (!list.length) {
        return {};
    }
    const pal = readPalette();
    const isNarrow = narrow.value;
    const today = parseIso(props.todayIso) || new Date();

    const starts = list.map((p) => parseIso(p.dataInizio) || today);
    const ends = list.map((p) => parseIso(p.deadlineIso));
    const minDate = new Date(Math.min(today.getTime(), ...starts.map((d) => d.getTime())) - DAY_MS);
    const maxDate = new Date(Math.max(today.getTime(), ...ends.map((d) => d.getTime())) + 2 * DAY_MS);
    const spanDays = (maxDate - minDate) / DAY_MS;

    const weekends = [];
    if (spanDays <= 65) {
        for (let t = minDate.getTime(); t <= maxDate.getTime(); t += DAY_MS) {
            const d = new Date(t);
            if (d.getDay() === 0 || d.getDay() === 6) {
                weekends.push([{ xAxis: t }, { xAxis: t + DAY_MS }]);
            }
        }
    }

    const leftWidth = isNarrow ? Math.min(148, Math.round(containerWidth.value * 0.44)) : 212;
    const rightWidth = isNarrow ? 12 : 68;
    const maxName = isNarrow ? 18 : 30;
    const maxSub = isNarrow ? 22 : 36;

    const bandColor = { ok: pal.success, warn: pal.warning, over: pal.danger };
    const ticks = dateTicks(minDate, maxDate, containerWidth.value - leftWidth - rightWidth);

    const yLabels = list.map((p) => {
        const sub = subLabel(p, true);
        const name = truncate(p.cliente || p.codice, maxName);
        const detail = truncate(sub.txt, maxSub);
        const styleKey = sub.cls === 'loss' ? 'loss' : sub.cls === 'thin' ? 'thin' : 'gain';
        return detail ? `{name|${name}}\n{${styleKey}|${detail}}` : `{name|${name}}`;
    });

    const data = list.map((p, idx) => {
        const sDate = parseIso(p.dataInizio) || today;
        const eDate = parseIso(p.deadlineIso);
        const startTs = Math.min(sDate.getTime(), eDate.getTime());
        const endTs = Math.max(sDate.getTime(), eDate.getTime());
        const ratio = p.oreVendute ? Math.min(1, Math.max(0, (p.oreUsate || 0) / p.oreVendute)) : 0;

        return {
            value: [idx, startTs, endTs, ratio],
            project: p,
            band: bandOf(p),
            dlLabel: fmtShortDate(eDate),
        };
    });

    return {
        grid: {
            top: 30,
            bottom: 24,
            left: leftWidth,
            right: rightWidth,
            containLabel: false,
        },
        tooltip: {
            trigger: 'item',
            confine: true,
            backgroundColor: pal.bg,
            borderColor: pal.line,
            borderWidth: 1,
            padding: 0,
            extraCssText: 'border-radius: var(--ui-radius-pop); box-shadow: var(--ui-shadow-pop);',
            formatter: (params) => (params.data?.project ? tooltipHtml(params.data.project) : ''),
        },
        xAxis: {
            type: 'time',
            position: 'top',
            min: minDate.getTime(),
            max: maxDate.getTime(),
            axisLine: { show: false },
            // customValues vale anche per le righe verticali: una per ogni data scritta
            axisTick: { show: false, customValues: ticks },
            splitLine: { show: true, lineStyle: { color: pal.line, width: 1 } },
            axisLabel: {
                color: pal.subtle,
                fontFamily: pal.font,
                fontSize: 11.5,
                fontWeight: 500,
                customValues: ticks,
                hideOverlap: true,
                formatter: (val) => fmtShortDate(new Date(val)),
            },
        },
        yAxis: {
            type: 'category',
            inverse: true,
            data: yLabels,
            axisLine: { show: false },
            axisTick: { show: false },
            splitLine: { show: false },
            axisLabel: {
                align: 'left',
                margin: leftWidth,
                textMargin: 0,
                lineHeight: 16,
                rich: {
                    name: { color: pal.fg, fontFamily: pal.font, fontSize: 13, fontWeight: 500 },
                    gain: { color: pal.success, fontFamily: pal.font, fontSize: 11.5, fontWeight: 400 },
                    thin: { color: pal.warning, fontFamily: pal.font, fontSize: 11.5, fontWeight: 600 },
                    loss: { color: pal.danger, fontFamily: pal.font, fontSize: 11.5, fontWeight: 600 },
                },
            },
        },
        series: [
            {
                type: 'custom',
                clip: false,
                renderItem: (params, api) => {
                    const yIdx = api.value(0);
                    const startCoord = api.coord([api.value(1), yIdx]);
                    const endCoord = api.coord([api.value(2), yIdx]);
                    const ratio = api.value(3);
                    const item = data[params.dataIndex];
                    const barH = 11;
                    const y = startCoord[1] - barH / 2;
                    const totalW = Math.max(6, endCoord[0] - startCoord[0]);
                    const usedW = ratio > 0 ? Math.max(5, totalW * ratio) : 0;

                    const children = [
                        {
                            type: 'rect',
                            shape: { x: startCoord[0], y, width: totalW, height: barH, r: 5.5 },
                            style: { fill: pal.track },
                        },
                    ];

                    if (usedW > 0) {
                        children.push({
                            type: 'rect',
                            shape: { x: startCoord[0], y, width: usedW, height: barH, r: 5.5 },
                            style: { fill: bandColor[item.band] || pal.success },
                        });
                    }

                    children.push({
                        type: 'line',
                        shape: { x1: endCoord[0], y1: y - 5, x2: endCoord[0], y2: y + barH + 5 },
                        style: { stroke: pal.fg, lineWidth: 2, lineCap: 'round' },
                    });

                    if (!isNarrow) {
                        // la data non finisce sotto la linea di oggi: se si toccano, passa oltre
                        const todayX = api.coord([today.getTime(), yIdx])[0];
                        const labelX = endCoord[0] + 8;
                        const crossesToday = todayX > labelX - 4 && todayX < labelX + 44;
                        children.push({
                            type: 'text',
                            style: {
                                text: item.dlLabel,
                                x: crossesToday ? todayX + 8 : labelX,
                                y: startCoord[1],
                                fill: pal.fg2,
                                font: `500 12px ${pal.font}`,
                                textVerticalAlign: 'middle',
                            },
                        });
                    }

                    return { type: 'group', children };
                },
                data,
                markArea: weekends.length
                    ? { silent: true, itemStyle: { color: pal.weekend }, data: weekends }
                    : undefined,
                markLine: {
                    silent: true,
                    // riferimento fisso: animata, ricresceva a ogni ridimensionamento
                    animation: false,
                    symbol: 'none',
                    lineStyle: { color: pal.danger, width: 1.5, type: [4, 3] },
                    label: {
                        show: true,
                        // in fondo: in cima l'asse delle date è già occupato dalle etichette dei mesi
                        position: 'end',
                        formatter: 'oggi',
                        color: pal.danger,
                        fontFamily: pal.font,
                        fontSize: 11.5,
                        fontWeight: 600,
                        distance: 6,
                    },
                    data: [{ xAxis: today.getTime() }],
                },
            },
        ],
    };
});

const packageOption = computed(() => {
    const list = packageProjects.value;
    if (!list.length) {
        return {};
    }
    const pal = readPalette();
    const isNarrow = narrow.value;
    const leftWidth = isNarrow ? Math.min(148, Math.round(containerWidth.value * 0.44)) : 212;
    const rightWidth = isNarrow ? 12 : 68;
    const maxName = isNarrow ? 18 : 30;
    const maxSub = isNarrow ? 22 : 36;
    const bandColor = { ok: pal.success, warn: pal.warning, over: pal.danger };

    const yLabels = list.map((p) => {
        const sub = subLabel(p, true);
        const name = truncate(p.cliente || p.codice, maxName);
        const detail = truncate(sub.txt, maxSub);
        const styleKey = sub.cls === 'loss' ? 'loss' : sub.cls === 'thin' ? 'thin' : 'gain';
        return detail ? `{name|${name}}\n{${styleKey}|${detail}}` : `{name|${name}}`;
    });

    const data = list.map((p, idx) => ({
        value: [idx, Math.min(100, Math.max(0, pctOf(p)))],
        project: p,
        band: bandOf(p),
        pctLabel: `${Math.round(pctOf(p))}%`,
    }));

    return {
        grid: {
            top: 8,
            bottom: 8,
            left: leftWidth,
            right: rightWidth,
            containLabel: false,
        },
        tooltip: {
            trigger: 'item',
            confine: true,
            backgroundColor: pal.bg,
            borderColor: pal.line,
            borderWidth: 1,
            padding: 0,
            extraCssText: 'border-radius: var(--ui-radius-pop); box-shadow: var(--ui-shadow-pop);',
            formatter: (params) => (params.data?.project ? tooltipHtml(params.data.project) : ''),
        },
        xAxis: {
            type: 'value',
            min: 0,
            max: 100,
            show: false,
        },
        yAxis: {
            type: 'category',
            inverse: true,
            data: yLabels,
            axisLine: { show: false },
            axisTick: { show: false },
            splitLine: { show: false },
            axisLabel: {
                align: 'left',
                margin: leftWidth,
                textMargin: 0,
                lineHeight: 16,
                rich: {
                    name: { color: pal.fg, fontFamily: pal.font, fontSize: 13, fontWeight: 500 },
                    gain: { color: pal.success, fontFamily: pal.font, fontSize: 11.5, fontWeight: 400 },
                    thin: { color: pal.warning, fontFamily: pal.font, fontSize: 11.5, fontWeight: 600 },
                    loss: { color: pal.danger, fontFamily: pal.font, fontSize: 11.5, fontWeight: 600 },
                },
            },
        },
        series: [
            {
                type: 'custom',
                clip: false,
                renderItem: (params, api) => {
                    const yIdx = api.value(0);
                    const pctVal = api.value(1);
                    const x0 = api.coord([0, yIdx])[0];
                    const x100 = api.coord([100, yIdx])[0];
                    const yCenter = api.coord([0, yIdx])[1];
                    const item = data[params.dataIndex];
                    const barH = 11;
                    const y = yCenter - barH / 2;
                    const fullW = Math.max(8, x100 - x0);
                    const usedW = pctVal > 0 ? Math.max(5, fullW * (pctVal / 100)) : 0;
                    const threshX = x0 + fullW * RENEW_THRESHOLD;

                    const children = [
                        {
                            type: 'rect',
                            shape: { x: x0, y, width: fullW, height: barH, r: 5.5 },
                            style: { fill: pal.track },
                        },
                    ];

                    if (usedW > 0) {
                        children.push({
                            type: 'rect',
                            shape: { x: x0, y, width: usedW, height: barH, r: 5.5 },
                            style: { fill: bandColor[item.band] || pal.success },
                        });
                    }

                    // Tacca soglia rinnovo 75%
                    children.push({
                        type: 'rect',
                        shape: { x: threshX - 1, y, width: 2, height: barH },
                        style: { fill: pal.bg },
                    });

                    if (!isNarrow) {
                        children.push({
                            type: 'text',
                            style: {
                                text: item.pctLabel,
                                x: x100 + 8,
                                y: yCenter,
                                fill: pal.fg2,
                                font: `500 12px ${pal.font}`,
                                textVerticalAlign: 'middle',
                            },
                        });
                    }

                    return { type: 'group', children };
                },
                data,
            },
        ],
    };
});

function onChartClick(params) {
    const code = params?.data?.project?.codice;
    if (code) {
        emit('select', code);
    }
}
</script>

<template>
    <div ref="containerRef" class="ui-chart-well dash-tl-well" data-ui-wake-scroll>
        <template v-if="hasAny">
            <EChart
                v-if="datedProjects.length"
                :option="datedOption"
                :height="datedHeight"
                aria-label="Timeline dei progetti aperti con deadline"
                @chart-click="onChartClick"
                @theme-change="themeTick++"
            />

            <div v-if="packageProjects.length" class="dash-tl-pkg" :class="{ 'has-sep': datedProjects.length }">
                <div class="dash-tl-pkg-head">
                    <span class="ui-label">Pacchetti ore a consumo · senza deadline</span>
                    <span class="ui-small ui-muted">Ore usate sul pacchetto · da rinnovare dal 75%</span>
                </div>
                <EChart
                    :option="packageOption"
                    :height="packageHeight"
                    aria-label="Consumo ore dei pacchetti a consumo senza deadline"
                    @chart-click="onChartClick"
                    @theme-change="themeTick++"
                />
            </div>
        </template>

        <UiEmpty
            v-else
            title="Nessun progetto in timeline"
            text="Inserisci una deadline o apri un pacchetto ore per visualizzare la timeline."
        />
    </div>
</template>
