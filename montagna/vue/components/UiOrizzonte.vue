<script setup>
// Orizzonte: sopra la linea di terra gli incassi (cime), sotto le uscite (valli), stesso asse del
// tempo e stessa scala in euro. Sotto l'asse una riga per lavoro, con le ore usate.
//   cime    [{ id, titolo, sotto?, importo, data, href }]                          incassi alla consegna
//   uscite  [{ id, titolo, importo, data, tassa?, href }]                          date 'YYYY-MM-DD'
//   righe   [{ id, titolo, inizio?, fine?, quota?, nota?, perdita?, lettura?, href }]  id uguale alla cima = si accendono insieme
//   gruppo  { titolo, sotto?, nota?, righe: [{ id, titolo, quota?, nota?, allarme?, lettura?, href }] }
//           lavori senza data, separati dagli altri e fuori dall'asse del tempo: la barra è il pacchetto intero;
//           senza `quota` resta una linea tratteggiata
// Un lavoro senza `fine` resta in fondo, con «data da inserire». Slot #dati: l'angolo in alto a destra.
// Clic su una forma, una cifra o una riga: evento apri({ href, evento }). Con Inertia:
//   @apri="({ href, evento }) => { evento.preventDefault(); router.get(href); }"
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';
import { cartelli, daIso, dateAsse, GIORNO, neve, profilo, righeValli } from './orizzonte.js';
import { stagioneDi } from './useStagione.js';

const props = defineProps({
    oggi: { type: String, required: true },
    cime: { type: Array, default: () => [] },
    uscite: { type: Array, default: () => [] },
    righe: { type: Array, default: () => [] },
    gruppo: { type: Object, default: null },
    title: { type: String, default: 'Orizzonte' },
    pareggio: { type: Number, default: 0.75 },
});

const emit = defineEmits(['apri']);

const uid = useId();
const radice = ref(null);
const figura = ref(null);
const lettura = ref(null);
const W = ref(0);
const stagione = ref('inverno');
const attivo = ref(null); // { chiave, id, tocco }

const NEVE = { inverno: 0.34, primavera: 0.66, estate: 2, autunno: 0.84 };
const RIGA = 46;
const NOME = 27; // caratteri che stanno nella colonna dei nomi
const TESTATA_GRUPPO = 74; // linea, titolo, didascalia e respiro sopra la prima riga
const PERCENTO = 56; // spazio a destra della barra del gruppo

const giorno = (d) => d.toLocaleDateString('it-IT', { day: 'numeric', month: 'short' });
const euro = (n) => `${n < 0 ? '−' : ''}${Math.round(Math.abs(n)).toLocaleString('it-IT', { useGrouping: 'always' })} €`;
const somma = (l) => l.reduce((t, x) => t + x.importo, 0);
const taglia = (t) => (t.length > NOME ? `${t.slice(0, NOME - 1).trimEnd()}…` : t);
const tinta = (quota) => (quota > props.pareggio ? 'var(--ui-danger)' : quota > 0.5 ? 'var(--ui-fg)' : 'var(--ui-roccia-scura)');
const quando = (n) => {
    if (n < -1) {
        return `in ritardo di ${-n} giorni`;
    }
    return { '-1': 'in ritardo da ieri', 0: 'oggi', 1: 'domani' }[n] ?? `tra ${n} giorni`;
};

const adesso = computed(() => daIso(props.oggi));
const fra = (d) => Math.round((d - adesso.value) / GIORNO);
const conData = (l, campo) => l.filter((x) => x[campo]).map((x) => ({ ...x, al: daIso(x[campo]) })).sort((a, b) => a.al - b.al);

const incassi = computed(() => conData(props.cime, 'data').filter((c) => c.importo > 0));
const tutteLeUscite = computed(() => conData(props.uscite, 'data').filter((u) => u.importo > 0));
const inArrivo = computed(() => tutteLeUscite.value.filter((u) => u.al >= adesso.value));
const lavori = computed(() => [...conData(props.righe, 'fine'), ...props.righe.filter((r) => !r.fine)]);

const riposo = computed(() => {
    const parti = [];
    if (incassi.value.length) {
        parti.push('Alle consegne entrano ', { b: euro(somma(incassi.value)) });
    }
    if (inArrivo.value.length) {
        parti.push(parti.length ? ', entro il ' : 'Entro il ', `${giorno(inArrivo.value.at(-1).al)} escono `, { b: euro(somma(inArrivo.value)) });
    }
    const vecchie = somma(tutteLeUscite.value.filter((u) => u.al < adesso.value));
    if (vecchie) {
        parti.push(parti.length ? `, più ${euro(vecchie)} già scaduti` : `Uscite già scadute per ${euro(vecchie)}`);
    }
    return parti.length ? [...parti, '.'] : ['Nessun incasso e nessuna uscita con una data.'];
});

const disegno = computed(() => {
    const w = W.value;
    if (!w) {
        return null;
    }
    const stretto = w < 640;
    const L = stretto ? 0 : 230;
    const R = stretto ? 0 : 54;
    const oggi = adesso.value;
    const datati = lavori.value.filter((r) => r.al);
    const alto = stretto ? Math.min(120, w * 0.3) : Math.min(200, w * 0.17);
    const max = Math.max(1, ...incassi.value.map((c) => c.importo), ...inArrivo.value.map((u) => u.importo));

    // il passato non prende mai più spazio di una volta e mezza il futuro
    const date = [...datati, ...incassi.value, ...inArrivo.value].map((x) => +x.al);
    const fine = Math.max(...date, +oggi + 60 * GIORNO) + 3 * GIORNO;
    const inizi = stretto ? incassi.value.map((c) => +c.al) : datati.map((r) => Math.min(+(daIso(r.inizio) ?? oggi), +r.al));
    const t0 = Math.max(Math.min(+oggi, ...inizi) - (stretto ? 26 : 1) * GIORNO, +oggi - (fine - oggi) * 1.5);
    const x = (d) => L + ((d - t0) / (fine - t0)) * (w - L - R);
    const xOggi = x(oggi);

    const posti = cartelli(
        incassi.value.map((c, i) => ({ c, i, X: Math.max(x(c.al), L), a: (c.importo / max) * alto, testo: euro(c.importo) })),
        xOggi,
        w,
    );
    const B = Math.max(0, ...posti.map((m) => m.su)) + 24;
    const V = (Math.max(0, ...inArrivo.value.map((u) => u.importo)) / max) * alto;
    const asse = B + V + 58;
    const primaRiga = asse + 14;
    const fineLavori = primaRiga + lavori.value.length * RIGA;
    const sospesi = stretto ? [] : (props.gruppo?.righe ?? []);
    const fondo = fineLavori + (sospesi.length ? TESTATA_GRUPPO + sospesi.length * RIGA : 0);

    const yNeve = B - alto * (NEVE[stagione.value] ?? NEVE.inverno);
    const cime = posti.map((m) => {
        const y = B - m.su - 8;
        const giorni = fra(m.c.al);
        return {
            id: m.c.id,
            chiave: `c${m.c.id}`,
            al: m.c.al,
            href: m.c.href,
            clip: `${uid}-c${m.i}`,
            forma: profilo(m.X, B, m.a, m.i, -1),
            neve: neve(m.X, yNeve),
            presa: { x: m.x0 - 5, y: y - 16, width: m.x1 - m.x0 + 10, height: 23 },
            filo: m.su - m.a > 8 ? { x: m.X, y1: B - m.a - 2, y2: y + 5 } : null,
            testo: m.testo,
            tx: (m.x0 + m.x1) / 2,
            ty: y,
            tardi: giorni < 0,
            nome: `${m.c.titolo}, ${m.testo}, ${giorno(m.c.al)}`,
            lettura: [{ b: m.c.titolo }, `${m.c.sotto ? `, ${m.c.sotto}` : ''}. Entrano ${m.testo} il ${giorno(m.c.al)}, ${quando(giorni)}.`],
        };
    });

    const conPosto = inArrivo.value.map((u, i) => ({ ...u, i, X: x(u.al), testo: euro(u.importo) }));
    const righeCifre = righeValli(conPosto, w);
    const valli = conPosto.sort((a, b) => b.importo - a.importo).map((u) => {
        const a = Math.max((u.importo / max) * alto, 3);
        const n = righeCifre.get(u) ?? -1; // senza posto la cifra si legge passando sulla valle
        const mezzo = n < 0 ? 12 : u.testo.length * 3.9 + 4;
        const y = n < 0 ? B + 2 : B + V + 1 + n * 16;
        return {
            chiave: `u${u.id}`,
            al: u.al,
            href: u.href,
            tassa: Boolean(u.tassa),
            forma: profilo(u.X, B, a, u.i, 1),
            zona: { x: u.X - 11, y: B, width: 22, height: y - B },
            presa: { x: u.X - mezzo, y, width: 2 * mezzo, height: n < 0 ? a + 8 : 20 },
            testo: n < 0 ? null : u.testo,
            tx: u.X,
            ty: B + V + 16 + n * 16,
            nome: `${u.titolo}, uscita di ${u.testo}, ${giorno(u.al)}`,
            lettura: [{ b: u.titolo }, `. Escono ${u.testo} il ${giorno(u.al)}, ${quando(fra(u.al))}.`],
        };
    });

    const righe = stretto ? [] : lavori.value.map((r, i) => {
        const y = primaRiga + i * RIGA;
        const b = r.al ? Math.max(x(r.al), L) : w - R;
        const a = r.al ? Math.max(L, Math.min(b, x(daIso(r.inizio) ?? oggi))) : xOggi;
        const largo = Math.max(6, b - a);
        const quota = r.quota ?? 0;
        const tardi = Boolean(r.al) && fra(r.al) < 0;
        const data = r.al ? giorno(r.al) : 'data da inserire';
        return {
            id: r.id,
            chiave: `r${r.id}`,
            href: r.href,
            y,
            by: y + 14,
            titolo: taglia(r.titolo),
            nota: r.nota,
            perdita: Boolean(r.perdita),
            datata: Boolean(r.al),
            a,
            b,
            largo,
            usate: quota > 0 ? Math.max(6, largo * Math.min(1, quota)) : 0,
            tinta: tinta(quota),
            tacca: largo > 60 ? a + largo * props.pareggio - 1 : null,
            tardi,
            data,
            tx: (tardi ? Math.max(b, xOggi) : r.al ? b : xOggi) + 9,
            nome: [r.titolo, r.nota, data].filter(Boolean).join('. '),
            lettura: [{ b: r.titolo }, r.lettura ?? `. ${data}.`],
        };
    });

    // solo un riferimento: niente asse del tempo, la barra è il pacchetto intero
    const largoGruppo = w - PERCENTO - L;
    const righeGruppo = sospesi.map((r, i) => {
        const y = fineLavori + TESTATA_GRUPPO + i * RIGA;
        const misurata = r.quota != null;
        const percento = misurata ? `${Math.round(r.quota * 100)}%` : 'ore vendute da inserire';
        return {
            id: r.id,
            chiave: `g${r.id}`,
            href: r.href,
            y,
            by: y + 10,
            titolo: taglia(r.titolo),
            nota: r.nota,
            allarme: Boolean(r.allarme),
            misurata,
            usate: r.quota > 0 ? Math.max(10, largoGruppo * Math.min(1, r.quota)) : 0,
            tinta: tinta(r.quota ?? 0),
            percento,
            nome: [r.titolo, r.nota, percento].filter(Boolean).join('. '),
            lettura: [{ b: r.titolo }, r.lettura ?? `. ${percento}.`],
        };
    });

    return {
        stretto,
        W: w,
        H: stretto ? asse + 4 : fondo,
        B,
        asse,
        fineLavori,
        fondo,
        xOggi,
        xNomi: L,
        largoGruppo,
        righeGruppo,
        date: stretto ? [] : dateAsse(new Date(t0), new Date(fine), (w - L - R) / ((fine - t0) / GIORNO)).map((d) => ({ x: x(d), testo: Math.abs(x(d) - xOggi) > 46 ? giorno(d) : null })),
        cime,
        valli,
        // il Tab segue il calendario, le forme restano disegnate dalla più grande alla più piccola
        segni: [...cime, ...valli].sort((a, b) => a.al - b.al),
        righe,
        letture: new Map([...cime, ...valli, ...righe, ...righeGruppo].map((s) => [s.chiave, s])),
    };
});

const parti = computed(() => disegno.value?.letture.get(attivo.value?.chiave)?.lettura ?? riposo.value);
const acceso = (s) => Boolean(attivo.value) && (attivo.value.chiave === s.chiave || (s.id !== undefined && attivo.value.id === s.id));
const scelta = computed(() => Boolean(disegno.value) && [...disegno.value.cime, ...disegno.value.valli].some(acceso));

/* Mouse e tastiera leggono passando. Il dito non passa: il primo tocco legge, il secondo apre. */
let dito = false;
const segnoDi = (e) => disegno.value?.letture.get(e.target.closest?.('[data-h]')?.dataset.h) ?? null;
const leggi = (s, tocco = false) => {
    attivo.value = s ? { chiave: s.chiave, id: s.id, tocco } : null;
};

function onPointerdown(e) {
    dito = e.pointerType === 'touch';
}

function onPassa(e) {
    if (!dito && e.pointerType !== 'touch') {
        leggi(segnoDi(e));
    }
}

function apri(e, href) {
    if (!href || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
    }
    emit('apri', { href, evento: e });
    if (!e.defaultPrevented && !e.target.closest('a')) {
        window.location.assign(href); // forma senza collegamento proprio e nessuno in ascolto
    }
}

function onClick(e) {
    const s = segnoDi(e);
    if (dito && s && s.chiave !== attivo.value?.chiave) {
        e.preventDefault();
        leggi(s, true);
    } else if (s) {
        apri(e, s.href);
    } else if (dito) {
        leggi(null);
    }
}

/* La riga di lettura è alta quanto la frase più lunga: cambiando frase la figura non si muove. */
async function fissaAltezza() {
    await nextTick();
    const p = lettura.value;
    if (!p || !disegno.value) {
        return;
    }
    const prova = p.cloneNode(false);
    prova.style.cssText = `position:absolute;visibility:hidden;min-height:0;width:${p.clientWidth}px`;
    p.after(prova);
    let alta = 0;
    [riposo.value, ...[...disegno.value.letture.values()].map((s) => [...s.lettura, ' Apri'])].forEach((frase) => {
        prova.replaceChildren(...frase.map((t) => (t.b ? Object.assign(document.createElement('b'), { textContent: t.b }) : t)));
        alta = Math.max(alta, prova.offsetHeight);
    });
    prova.remove();
    p.style.minHeight = `${alta}px`;
}

let misura = null;
let osserva = null;
const leggiStagione = () => {
    stagione.value = radice.value?.closest('[data-ui-stagione]')?.dataset.uiStagione ?? stagioneDi();
};

onMounted(() => {
    leggiStagione();
    osserva = new MutationObserver(leggiStagione);
    osserva.observe(document.documentElement, { attributes: true, attributeFilter: ['data-ui-stagione'] });
    W.value = figura.value.clientWidth;
    misura = new ResizeObserver(() => {
        W.value = figura.value?.clientWidth ?? 0;
    });
    misura.observe(figura.value);
    document.fonts?.ready.then(fissaAltezza);
});

onBeforeUnmount(() => {
    misura?.disconnect();
    osserva?.disconnect();
});

watch(disegno, () => {
    if (attivo.value && !disegno.value?.letture.has(attivo.value.chiave)) {
        attivo.value = null;
    }
    fissaAltezza();
}, { flush: 'post' });
</script>

<template>
    <section
        ref="radice"
        class="ui-chart-well ui-orizzonte"
        :aria-labelledby="`${uid}-t`"
        @pointerdown="onPointerdown"
        @keydown="dito = false"
        @pointerleave="!dito && leggi(null)"
    >
        <div class="ui-orizzonte-testa">
            <h2 :id="`${uid}-t`">{{ title }}</h2>
            <p ref="lettura" class="ui-orizzonte-lettura">
                <template v-for="(t, i) in parti" :key="i"><b v-if="t.b">{{ t.b }}</b><template v-else>{{ t }}</template></template>
                <a v-if="attivo?.tocco" :href="disegno.letture.get(attivo.chiave)?.href" @click="apri($event, disegno.letture.get(attivo.chiave)?.href)">Apri</a>
            </p>
            <div v-if="$slots.dati" class="ui-orizzonte-dati"><slot name="dati" /></div>
        </div>

        <ul v-if="disegno?.stretto" class="ui-orizzonte-legenda">
            <li><i class="is-cima" style="background: var(--ui-roccia)" />incasso alla consegna</li>
            <li><i class="is-valle" style="background: var(--ui-roccia-scura)" />tasse</li>
            <li><i class="is-valle" style="background: var(--ui-roccia)" />altre spese</li>
        </ul>
        <ul v-else-if="disegno?.righe.length || disegno?.righeGruppo.length" class="ui-orizzonte-legenda">
            <li><i style="background: var(--ui-roccia-scura)" />ore usate</li>
            <li><i style="background: var(--ui-fg)" />oltre metà</li>
            <li><i style="background: var(--ui-danger)" />oltre il pareggio, {{ Math.round(pareggio * 100) }}%</li>
            <li><i style="background: var(--ui-resto)" />ore residue</li>
            <li v-if="disegno.righe.length"><i class="is-tacca" />consegna</li>
        </ul>

        <svg
            ref="figura"
            class="ui-orizzonte-figura"
            :class="{ 'is-scelta': scelta }"
            role="group"
            aria-label="Incassi, uscite e avanzamento dei lavori nel tempo"
            :viewBox="disegno ? `0 0 ${disegno.W} ${disegno.H}` : undefined"
            :style="{ height: disegno ? `${disegno.H}px` : undefined }"
            @pointerover="onPassa"
            @focusin="onPassa"
            @focusout="!dito && leggi(null)"
            @click="onClick"
        >
            <template v-if="disegno">
                <defs>
                    <clipPath v-for="c in disegno.cime" :id="c.clip" :key="c.clip"><path :d="c.forma" /></clipPath>
                </defs>

                <template v-for="(d, i) in disegno.date" :key="`d${i}`">
                    <line class="ui-orizzonte-data" :x1="d.x" :x2="d.x" :y1="disegno.asse" :y2="disegno.fineLavori - 8" />
                    <text v-if="d.testo" class="is-quieto" :x="d.x" :y="disegno.asse - 6" text-anchor="middle">{{ d.testo }}</text>
                </template>

                <g v-for="c in disegno.cime" :key="c.chiave" class="ui-orizzonte-forma" :class="{ 'is-su': acceso(c) }" :data-h="c.chiave">
                    <path :d="c.forma" fill="var(--ui-roccia)" />
                    <g :clip-path="`url(#${c.clip})`"><path :d="c.neve" fill="var(--ui-neve)" /></g>
                    <path :d="c.forma" fill="none" stroke="var(--ui-roccia-scura)" stroke-opacity=".55" stroke-linejoin="round" />
                </g>
                <g v-for="v in disegno.valli" :key="v.chiave" class="ui-orizzonte-forma" :class="{ 'is-su': acceso(v) }" :data-h="v.chiave">
                    <rect v-bind="v.zona" fill="transparent" />
                    <path :d="v.forma" :fill="v.tassa ? 'var(--ui-roccia-scura)' : 'var(--ui-roccia)'" stroke="var(--ui-bg)" />
                </g>

                <a v-for="s in disegno.segni" :key="`a${s.chiave}`" :href="s.href" :data-h="s.chiave" :aria-label="s.nome">
                    <rect class="ui-orizzonte-presa" v-bind="s.presa" rx="6" />
                </a>

                <g v-if="!disegno.stretto" class="ui-orizzonte-chiave">
                    <path :transform="`translate(0 ${disegno.B - 14})`" d="M0,0h11l-5.5,-8z" fill="var(--ui-roccia)" />
                    <text class="is-quieto" x="18" :y="disegno.B - 14">incasso alla consegna</text>
                    <path :transform="`translate(0 ${disegno.B + 22})`" d="M0,-8h11l-5.5,8z" fill="var(--ui-roccia-scura)" />
                    <text class="is-quieto" x="18" :y="disegno.B + 22">tasse</text>
                    <path :transform="`translate(0 ${disegno.B + 41})`" d="M0,-8h11l-5.5,8z" fill="var(--ui-roccia)" />
                    <text class="is-quieto" x="18" :y="disegno.B + 41">altre spese</text>
                </g>

                <g pointer-events="none" aria-hidden="true">
                    <line class="ui-orizzonte-terra" x1="0" :x2="disegno.W" :y1="disegno.B" :y2="disegno.B" />
                    <path class="ui-orizzonte-oggi" :d="`M${disegno.xOggi},16V${disegno.asse - 20}${disegno.stretto ? '' : `M${disegno.xOggi},${disegno.asse}V${disegno.fineLavori - 8}`}`" />
                    <template v-for="c in disegno.cime" :key="`t${c.chiave}`">
                        <line v-if="c.filo" :x1="c.filo.x" :x2="c.filo.x" :y1="c.filo.y1" :y2="c.filo.y2" stroke="var(--ui-roccia-scura)" />
                        <text class="has-alone" :class="c.tardi ? 'is-rosso' : 'is-forte'" :x="c.tx" :y="c.ty" text-anchor="middle">{{ c.testo }}</text>
                    </template>
                    <template v-for="v in disegno.valli" :key="`t${v.chiave}`">
                        <text v-if="v.testo" class="has-alone" :x="v.tx" :y="v.ty" text-anchor="middle">{{ v.testo }}</text>
                    </template>
                    <text class="is-forte has-alone" :x="disegno.xOggi" :y="disegno.asse - 6" text-anchor="middle">oggi</text>
                </g>

                <a v-for="r in disegno.righe" :key="r.chiave" class="ui-orizzonte-riga" :class="{ 'is-su': acceso(r) }" :href="r.href" :data-h="r.chiave" :aria-label="r.nome">
                    <rect class="ui-orizzonte-presa" x="-12" :y="r.y - 4" :width="disegno.W + 24" height="44" rx="8" />
                    <text class="is-nome" x="0" :y="r.y + 14">{{ r.titolo }}</text>
                    <text v-if="r.nota" :class="{ 'is-rosso': r.perdita }" x="0" :y="r.y + 32">{{ r.nota }}</text>
                    <template v-if="r.datata">
                        <rect class="ui-orizzonte-resto" :x="r.a" :y="r.by" :width="r.largo" height="10" rx="5" />
                        <rect v-if="r.usate" :x="r.a" :y="r.by" :width="r.usate" height="10" rx="5" :fill="r.tinta" />
                        <rect v-if="r.tacca !== null" :x="r.tacca" :y="r.by" width="2" height="10" fill="var(--ui-bg)" />
                        <rect :x="r.b - 1" :y="r.by - 5" width="2" height="20" fill="var(--ui-fg)" />
                    </template>
                    <path v-else :d="`M${r.a + 116},${r.by + 5}H${r.b}`" stroke="var(--ui-roccia)" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round" />
                    <text class="has-alone" :class="{ 'is-rosso': r.tardi }" :x="r.tx" :y="r.by + 10">{{ r.data }}</text>
                </a>

                <g v-if="disegno.righeGruppo.length" role="group" :aria-label="gruppo.titolo">
                    <line class="ui-orizzonte-stacco" x1="0" :x2="disegno.W" :y1="disegno.fineLavori + 6" :y2="disegno.fineLavori + 6" />
                    <text class="is-forte" x="0" :y="disegno.fineLavori + 32">{{ gruppo.titolo }}</text>
                    <text v-if="gruppo.sotto" class="is-quieto" x="0" :y="disegno.fineLavori + 51">{{ gruppo.sotto }}</text>
                    <text v-if="gruppo.nota" class="is-forte" :x="disegno.W" :y="disegno.fineLavori + 32" text-anchor="end">{{ gruppo.nota }}</text>
                    <a v-for="r in disegno.righeGruppo" :key="r.chiave" class="ui-orizzonte-riga" :class="{ 'is-su': acceso(r) }" :href="r.href" :data-h="r.chiave" :aria-label="r.nome">
                        <rect class="ui-orizzonte-presa" x="-12" :y="r.y - 4" :width="disegno.W + 24" height="44" rx="8" />
                        <text class="is-nome" x="0" :y="r.y + 14">{{ r.titolo }}</text>
                        <text v-if="r.nota" :class="{ 'is-rosso': r.allarme }" x="0" :y="r.y + 32">{{ r.nota }}</text>
                        <template v-if="r.misurata">
                            <rect class="ui-orizzonte-resto" :x="disegno.xNomi" :y="r.by" :width="disegno.largoGruppo" height="10" rx="5" />
                            <rect v-if="r.usate" :x="disegno.xNomi" :y="r.by" :width="r.usate" height="10" rx="5" :fill="r.tinta" />
                            <rect :x="disegno.xNomi + disegno.largoGruppo * pareggio - 1" :y="r.by" width="2" height="10" fill="var(--ui-bg)" />
                            <text :x="disegno.xNomi + disegno.largoGruppo + 10" :y="r.by + 10">{{ r.percento }}</text>
                        </template>
                        <template v-else>
                            <text :x="disegno.xNomi" :y="r.by + 10">{{ r.percento }}</text>
                            <path :d="`M${disegno.xNomi + 164},${r.by + 5}H${disegno.xNomi + disegno.largoGruppo}`" stroke="var(--ui-roccia)" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round" />
                        </template>
                    </a>
                </g>
            </template>
        </svg>
    </section>
</template>
