/**
 * Comparsa e uscita "a filo della pagina" per chip, alert e toast.
 * Gemello delle funzioni omonime in js/montagna.js: se cambi una, cambia l'altra.
 *
 * Comparsa: lo spazio si apre, poi la superficie lascia .is-flat e sale (o affonda
 * nel suo incasso). Uscita: torna a filo (.is-flat), poi lo spazio si chiude e le
 * vicine scorrono al loro posto. Con prefers-reduced-motion non c'è movimento.
 *
 * Asse y (alert, toast): l'altezza si apre o si chiude e il contenuto sotto segue il flusso.
 * Asse x (chip in un campo che va a capo): FLIP delle vicine e dell'altezza del contenitore.
 *
 * In Vue: <Transition :css="false" @enter="(el, done) => enterEl(el, 'y').then(done)"
 *                                  @leave="(el, done) => leaveEl(el, 'y').then(done)">
 */
import { ref } from 'vue';

const EASE = 'cubic-bezier(.2, .7, .2, 1)';
const SPACE_MS = 260;

const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const seconds = (el, name) => (parseFloat(getComputedStyle(el).getPropertyValue(name)) || 0) * 1000;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function spaceFrames(el) {
    const cs = getComputedStyle(el);
    const parent = el.parentElement ? getComputedStyle(el.parentElement) : null;
    const gap = parent && /flex|grid/.test(parent.display) ? parseFloat(parent.rowGap) || 0 : 0;
    const open = { height: `${el.offsetHeight}px`, paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom, marginTop: cs.marginTop, marginBottom: cs.marginBottom };
    const shut = { height: '0px', paddingTop: '0px', paddingBottom: '0px', marginTop: '0px', marginBottom: '0px' };
    // il gap da togliere sta dopo l'elemento, o prima se è l'ultimo
    shut[el.nextElementSibling ? 'marginBottom' : 'marginTop'] = `${-gap}px`;
    return { open, shut };
}

/** In uscita taglia al bordo (il testo che sfuma non passa sotto le vicine); in entrata lascia un margine all'ombra. */
function animateSpace(el, from, to, clipMargin) {
    const keep = el.style.cssText;
    el.style.overflow = 'hidden';
    el.style.boxSizing = 'border-box';
    el.style.flexShrink = '0';
    if (clipMargin) {
        el.style.overflow = 'clip';
        el.style.overflowClipMargin = clipMargin;
    }
    return el.animate([from, to], { duration: SPACE_MS, easing: EASE }).finished.then(() => {
        el.style.cssText = keep;
    });
}

function flip(els, change) {
    const parent = els[0].parentElement;
    const sibs = [...parent.children].filter((c) => !els.includes(c));
    const box = (n) => n.getBoundingClientRect();
    const before = sibs.map(box);
    const hBefore = box(parent).height;
    change();
    const after = sibs.map(box);
    const hAfter = box(parent).height;
    const runs = [];
    sibs.forEach((n, k) => {
        const dx = before[k].left - after[k].left;
        const dy = before[k].top - after[k].top;
        if ((dx || dy) && after[k].width) {
            runs.push(n.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: SPACE_MS, easing: EASE }).finished);
        }
    });
    if (Math.abs(hAfter - hBefore) > 0.5) {
        runs.push(parent.animate([{ boxSizing: 'border-box', height: `${hBefore}px` }, { boxSizing: 'border-box', height: `${hAfter}px` }], { duration: SPACE_MS, easing: EASE }).finished);
    }
    return Promise.all(runs);
}

/** Le chip aggiunte insieme entrano insieme: le vicine si misurano una volta, prima di tutte. */
const pendingX = new Map();

function enterX(el) {
    const parent = el.parentElement;
    return new Promise((resolve) => {
        let batch = pendingX.get(parent);
        if (!batch) {
            batch = { els: [], done: [] };
            pendingX.set(parent, batch);
            queueMicrotask(async () => {
                pendingX.delete(parent);
                batch.els.forEach((e) => {
                    e.style.display = 'none';
                });
                const space = flip(batch.els, () => batch.els.forEach((e) => {
                    e.style.display = '';
                }));
                await sleep(SPACE_MS * 0.5);
                batch.els.forEach((e) => {
                    if (!e.dataset.uiLeaving) {
                        e.classList.remove('is-flat');
                    }
                });
                await space;
                batch.done.forEach((r) => r());
            });
        }
        batch.els.push(el);
        batch.done.push(resolve);
    });
}

/** Fa comparire un elemento appena inserito. */
export async function enterEl(el, axis = 'y') {
    if (reduced()) {
        return;
    }
    el.classList.add('is-flat');
    if (axis === 'x') {
        return enterX(el);
    }
    const { open, shut } = spaceFrames(el);
    const space = animateSpace(el, shut, open, '24px');
    await sleep(SPACE_MS * 0.5); // sale mentre lo spazio finisce di aprirsi
    if (!el.dataset.uiLeaving) {
        el.classList.remove('is-flat'); // chiuso mentre entrava: resta a filo
    }
    await space;
}

/** Porta un elemento a filo e ne chiude lo spazio; non lo rimuove (lo fa Vue). */
export async function leaveEl(el, axis = 'y') {
    if (reduced()) {
        return;
    }
    el.dataset.uiLeaving = '1';
    el.classList.add('is-flat');
    if (axis === 'x') {
        await sleep(seconds(el, '--ui-dur-fast'));
        await flip([el], () => {
            el.style.display = 'none';
        });
        return;
    }
    await sleep(seconds(el, '--ui-dur-fast') * 0.6); // a filo quasi del tutto, poi si chiude
    const { open, shut } = spaceFrames(el);
    await animateSpace(el, open, shut);
    el.style.display = 'none'; // evita un frame a piena misura prima che Vue lo tolga
}

/**
 * Risveglio e addormentamento (animazioni CSS ui-wake / ui-sleep, vedi tokens.css):
 * mentre girano spengono le transizioni (.ui-waking / .ui-asleep), che altrimenti
 * ripartirebbero a ogni frame inseguendo la profondità. Gemello di js/montagna.js.
 * fallAsleep() (esportata come sleep) riporta tutto a filo insieme; wake() fa risvegliare la pagina; ciò che al
 * risveglio è sotto la linea di accensione resta a filo col dato spento e si accende (sale,
 * poi compare il dato) al 65% su desktop (≥ 768px) e all'80% su mobile (< 768px).
 * WAKE_SCROLL: tutto ciò che ha forma propria (superfici, controlli, badge…): sale in --ui-bg,
 * poi colore e testo arrivano col dato. CONTAINERS e FORMS sono ripetuti in tokens.css
 * (regola del dato): se cambi un elenco, cambia gli altri.
 * Il plugin Vue chiama listenInertia(): a ogni cambio di pagina Inertia si addormenta e la nuova pagina si risveglia.
 */
/**
 * Linea di accensione allo scroll: su desktop (≥ 768px) il bordo superiore deve salire
 * sopra il 65% della finestra (35% dal fondo), così il rilievo entra dove cade lo sguardo;
 * su mobile (< 768px) resta all'80% (20% dal fondo). Usata anche da UiCountUp e vReveal.
 */
export const WAKE_LINE_DESKTOP = 0.35;
export const WAKE_LINE_MOBILE = 0.2;
export const WAKE_DESKTOP_MQ = '(min-width: 768px)';
export const WAKE_BOTTOM_BUFFER = 48;
const wakeMQ = typeof matchMedia !== 'undefined' ? matchMedia(WAKE_DESKTOP_MQ) : null;

export function wakeLine() {
    return wakeMQ?.matches ? WAKE_LINE_DESKTOP : WAKE_LINE_MOBILE;
}

export function wakeMargin() {
    return `0px 0px -${Math.round(wakeLine() * 100)}% 0px`;
}

// Retrocompatibilità: costanti calcolate al caricamento del modulo
export const WAKE_LINE = wakeLine();
export const WAKE_MARGIN = wakeMargin();

const WAKE_SCROLL = '[data-ui-wake-scroll], .ui-card, .ui-raised, .ui-raised-sm, .ui-sunken, .ui-sunken-lg, .ui-chart-well, .ui-dish, .ui-orb, .ui-kpi, .ui-stats, .ui-telemetry, .ui-telemetry-inline, .ui-screen, .ui-screen-keys, .ui-table-wrap, .ui-tiles, .ui-list, .ui-pill-panel, .ui-segmented, .ui-fieldset, .ui-field, .ui-input-group, .ui-input, .ui-select, .ui-textarea, .ui-check, .ui-switch, .ui-range, .ui-drop, .ui-combobox, .ui-datepicker, .ui-btn, .ui-btn-group, .ui-btn-niche, .ui-btn-cluster, .ui-close, .ui-alert, .ui-label-hazard, .ui-accordion, .ui-dataplate, .ui-group-frame, .ui-timeline, .ui-steps, .ui-empty, .ui-calendar, .ui-tabs, .ui-pagination, .ui-progress, .ui-tag, .ui-badge-round, .ui-satellite, .ui-hazard, .ui-ring, .ui-spinner, .ui-skeleton, .ui-drop-loader, .ui-dial, .ui-gauge, .ui-nixie, .ui-segbar, .ui-led, .ui-bars, .ui-badge, .ui-chip, .ui-avatar, .ui-brand:not(:has(img)), .ui-engraved, .ui-mark';
// contenitori del dato: i loro figli senza forma propria sfumano col dato
const CONTAINERS = '[data-ui-page-scope], [data-ui-wake-scroll], .ui-card, .ui-raised, .ui-raised-sm, .ui-sunken, .ui-sunken-lg, .ui-chart-well, .ui-dish, .ui-kpi, .ui-stats, .ui-telemetry, .ui-telemetry-inline, .ui-screen, .ui-screen-keys, .ui-table-wrap, .ui-tiles, .ui-list, .ui-pill-panel, .ui-alert, .ui-label-hazard, .ui-accordion, .ui-dataplate, .ui-group-frame, .ui-timeline, .ui-steps, .ui-empty, .ui-calendar, .ui-field, .ui-fieldset';
// forme: salgono e non sfumano
const FORMS = `${WAKE_SCROLL}, .ui-tile, .ui-empty-mark`;
let wakeRun = null;
let scrollObserver = null;
let wakeMQBound = false;
const syncTargets = new Set();

/*
 * Il dato della pagina: contatori e reveal già a schermo aspettano che compaia il dato
 * (animationstart di ui-ink su :root), altrimenti conterebbero mentre sono ancora invisibili.
 * holdInk() (plugin, prima del mount), fallAsleep() e watchWake() trattengono; l'ui-ink del
 * risveglio rilascia.
 */
let inkHeld = false;
const inkWaiters = new Set();
const wokeWaiters = new Set();

/*
 * Modalità di movimento della pagina, scelta da chi usa l'app e salvata nel browser:
 * 'full' (completa) | 'open' (si forma tutta all'apertura, niente attese allo scroll) | 'off' (ferma).
 * prefers-reduced-motion vince sempre. Gemello di Montagna.setMotion() in js/montagna.js.
 */
const MOTION_KEY = 'ui-motion';

export function motionMode() {
    if (typeof document === 'undefined') {
        return 'full';
    }
    const { uiWake, uiMotion } = document.documentElement.dataset;
    if (uiWake === 'off' || uiMotion === 'off') {
        return 'off';
    }
    return uiMotion === 'open' ? 'open' : 'full';
}

/** Vero se la pagina non deve muoversi: scelta «ferma» o preferenza di sistema. */
export const motionStill = () => reduced() || motionMode() === 'off';

export function setMotion(mode) {
    const root = document.documentElement;
    const keep = mode === 'open' || mode === 'off';
    if (keep) {
        root.dataset.uiMotion = mode;
    } else {
        delete root.dataset.uiMotion;
    }
    try {
        if (keep) {
            localStorage.setItem(MOTION_KEY, mode);
        } else {
            localStorage.removeItem(MOTION_KEY);
        }
    } catch {
        // storage non disponibile: la scelta vale per questa pagina
    }
    wake(); // si vede subito com'è: la pagina si riforma, o resta ferma
}

if (typeof document !== 'undefined') {
    try {
        const saved = localStorage.getItem(MOTION_KEY);
        if (saved === 'open' || saved === 'off') {
            document.documentElement.dataset.uiMotion = saved;
        }
    } catch {
        // storage non disponibile
    }
}

/** Trattiene contatori e reveal fino al dato del prossimo risveglio (watchWake lo rilascia). */
export function holdInk() {
    inkHeld = true;
}

function releaseInk() {
    inkHeld = false;
    const fns = [...inkWaiters];
    inkWaiters.clear();
    fns.forEach((fn) => fn());
}

function releaseWoke() {
    const fns = [...wokeWaiters];
    wokeWaiters.clear();
    fns.forEach((fn) => fn());
}

/** Esegue fn quando la pagina ha terminato il risveglio (.ui-woke); restituisce la funzione di annullamento. */
export function whenWoke(fn) {
    if (typeof document === 'undefined') {
        return () => {};
    }
    const root = document.documentElement;
    const ready = () => root.classList.contains('ui-woke')
        && !inkHeld
        && root.dataset.uiWake !== 'manual'
        && !root.classList.contains('ui-asleep');
    if (ready()) {
        const raf = requestAnimationFrame(() => {
            if (ready()) {
                fn();
            } else {
                wokeWaiters.add(fn);
            }
        });
        return () => {
            cancelAnimationFrame(raf);
            wokeWaiters.delete(fn);
        };
    }
    wokeWaiters.add(fn);
    return () => wokeWaiters.delete(fn);
}

/** Esegue fn quando compare il dato della pagina (subito se è già comparso); restituisce l'annullamento. */
function whenPageInked(fn) {
    if (!inkHeld) {
        fn();
        return () => {};
    }
    inkWaiters.add(fn);
    return () => inkWaiters.delete(fn);
}

/** Rilascia quando parte l'ui-ink di questo risveglio (subito se è già partito). */
function armInk(run) {
    const root = document.documentElement;
    const onStart = (e) => {
        if (e.target === root && e.animationName === 'ui-ink') {
            go();
        }
    };
    const go = () => {
        root.removeEventListener('animationstart', onStart);
        if (wakeRun === run) {
            releaseInk();
        }
    };
    if (run.playState === 'running' && run.currentTime >= (run.effect?.getTiming().delay || 0)) {
        go();
        return;
    }
    root.addEventListener('animationstart', onStart);
    run.finished.then(go, go);
}

function isNearBottom() {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
        return true;
    }
    return window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - WAKE_BOTTOM_BUFFER;
}

/**
 * Osserva un elemento alla linea di accensione (65% desktop, 80% mobile),
 * si aggiorna al cambio di breakpoint e attiva gli elementi visibili a fondo pagina (entro 48px).
 * Con prefers-reduced-motion attiva subito senza osservare.
 * Con syncWake: true (UiCountUp), se l'elemento sta dentro una superficie [data-ui-asleep]
 * si sincronizza con l'animationstart di ui-ink del contenitore invece di osservare in autonomia.
 * All'apertura e dopo un cambio di pagina aspetta il dato della pagina (onDefer mentre aspetta).
 * Ritorna la funzione di pulizia. Usata da UiCountUp e vReveal.
 */
export function observeWakeLine(el, onEnter, threshold = 0.2, { syncWake = false, onDefer = null } = {}) {
    if (typeof window === 'undefined' || motionStill() || typeof IntersectionObserver === 'undefined') {
        onEnter();
        return () => {};
    }
    let done = false;
    let observer = null;
    let host = null;
    let cancelInk = null;
    const detachIO = () => {
        observer?.disconnect();
        observer = null;
        window.removeEventListener('scroll', checkBottom);
        wakeMQ?.removeEventListener('change', onMqChange);
    };
    const cleanup = () => {
        detachIO();
        cancelInk?.();
        cancelInk = null;
        syncTargets.delete(entry);
        host = null;
    };
    const fire = () => {
        if (done) {
            return;
        }
        done = true;
        cleanup();
        onEnter();
    };
    const checkBottom = () => {
        if (!isNearBottom()) {
            return;
        }
        const r = el.getBoundingClientRect();
        if (r.bottom > r.top && r.top < window.innerHeight && r.bottom > 0) {
            fire();
        }
    };
    const mountObserver = () => {
        observer?.disconnect();
        observer = new IntersectionObserver(([ioEntry]) => {
            if (ioEntry.isIntersecting) {
                fire();
            }
        }, { threshold, rootMargin: wakeMargin() });
        observer.observe(el);
    };
    const onMqChange = () => {
        if (!done && !host) {
            mountObserver();
            checkBottom();
        }
    };
    const entry = {
        el,
        get host() {
            return host;
        },
        link(container) {
            if (done) {
                return;
            }
            host = container;
            detachIO();
            onDefer?.();
        },
        fire,
    };
    if (syncWake) {
        syncTargets.add(entry);
        const asleep = el.closest?.('[data-ui-asleep]:not([data-ui-page-scope])');
        if (asleep) {
            entry.link(asleep);
            return cleanup;
        }
    }
    const start = () => {
        cancelInk = null;
        // già partito, o agganciato nel frattempo a un contenitore spento: lo avvia il suo wakeIn
        if (done || host) {
            return;
        }
        const r = el.getBoundingClientRect();
        if (motionMode() === 'open' || (r.bottom > r.top && r.top < window.innerHeight && r.bottom > 0)) {
            fire();
            return;
        }
        mountObserver();
        window.addEventListener('scroll', checkBottom, { passive: true });
        wakeMQ?.addEventListener('change', onMqChange);
    };
    // all'apertura e dopo un cambio di pagina si parte col dato della pagina, non mentre è ancora invisibile
    if (inkHeld) {
        onDefer?.();
    }
    cancelInk = whenPageInked(start);
    return cleanup;
}

function hasLooseText(el) {
    return [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
}

/**
 * Segna con data-ui-host i contenitori puri dentro i contenitori del dato: contengono una
 * forma e niente testo sciolto. La regola del dato (tokens.css) li attraversa, così sfuma
 * solo ciò che non ha forma e un bottone in una riga sale invece di comparire in dissolvenza.
 */
function markHosts(scope = document) {
    scope.querySelectorAll('[data-ui-host]').forEach((el) => el.removeAttribute('data-ui-host'));
    const visit = (el) => {
        for (const c of el.children) {
            if (c.matches(FORMS) || c.hasAttribute('data-ui-reveal') || !c.querySelector(FORMS) || hasLooseText(c)) {
                continue;
            }
            c.setAttribute('data-ui-host', '');
            visit(c);
        }
    };
    if (scope.matches?.(CONTAINERS)) {
        visit(scope);
    }
    scope.querySelectorAll(CONTAINERS).forEach(visit);
}

/** Toglie le classi di accensione tenendo transition: none sul commit dei valori nativi (evita una transizione spuria di 350ms). */
function settleClass(el, removeCls, addCls) {
    el.classList.add('ui-wake-settle');
    if (removeCls) {
        el.classList.remove(removeCls);
    }
    if (addCls) {
        el.classList.add(addCls);
    }
    void el.offsetWidth;
    el.classList.remove('ui-wake-settle');
}

/** Fine dell'accensione allo scroll: le classi si tolgono a tutti insieme, un solo ricalcolo per frame. */
const settleQueue = new Set();

function flushSettle() {
    const els = [...settleQueue];
    settleQueue.clear();
    els.forEach((el) => {
        el.classList.add('ui-wake-settle');
        el.classList.remove('ui-wake-in');
    });
    void document.documentElement.offsetWidth;
    els.forEach((el) => el.classList.remove('ui-wake-settle'));
}

function settleLater(el) {
    if (!settleQueue.size) {
        requestAnimationFrame(flushSettle);
    }
    settleQueue.add(el);
}

// .ui-wake-in dura 700ms; senza animazione (movimento ridotto, colori forzati: utilities.css) si chiude subito
const WAKE_IN_MAX = 1000;
const hardStill = () => reduced() || (typeof matchMedia !== 'undefined' && matchMedia('(forced-colors: active)').matches);
// un'attesa lenta (beginWait) muove la pagina anche in modalità «ferma»
const wakeStill = () => hardStill() || (motionMode() === 'off' && !slowPage);

export function watchWake() {
    if (typeof document === 'undefined') {
        return;
    }
    const root = document.documentElement;
    if (root.dataset.uiWake === 'manual' && !wakeStill()) {
        root.classList.remove('ui-woke');
        inkHeld = true;
        return;
    }
    const run = root.getAnimations?.().find((a) => a.animationName === 'ui-ink' && a.playState !== 'finished');
    if (!run) {
        settleClass(root, 'ui-waking', 'ui-woke'); // niente risveglio: contenuto libero
        releaseInk();
        releaseWoke();
        return;
    }
    root.classList.remove('ui-woke');
    root.classList.add('ui-waking');
    wakeRun = run;
    inkHeld = true;
    armInk(run);
    // un risveglio riavviato annulla il precedente: solo l'ultimo toglie la classe
    const done = () => {
        if (wakeRun === run) {
            settleClass(root, 'ui-waking', 'ui-woke');
            releaseWoke();
        }
    };
    run.finished.then(done, done);
}

function wakeIn(el) {
    markHosts(el); // il contenuto può essere cambiato mentre aspettava
    el.removeAttribute('data-ui-asleep');
    el.classList.add('ui-wake-in');
    const linked = [...syncTargets].filter((t) => t.host === el || el.contains(t.el));
    linked.forEach((t) => t.link(el));
    let inkFired = false;
    const startInk = () => {
        if (inkFired) {
            return;
        }
        inkFired = true;
        linked.forEach((t) => t.fire());
    };
    // niente getAnimations(): forzerebbe un ricalcolo dello stile per ogni elemento acceso
    // (a fondo pagina se ne accendono centinaia insieme). Bastano gli eventi, più un tetto.
    let timer = 0;
    let finished = false;
    const finish = () => {
        if (finished) {
            return;
        }
        finished = true;
        clearTimeout(timer);
        el.removeEventListener('animationstart', onStart);
        el.removeEventListener('animationend', onEnd);
        settleLater(el);
        startInk();
    };
    const onStart = (e) => {
        if (e.target !== el) {
            return;
        }
        if (e.animationName === 'ui-wake') {
            // partita in ritardo (era nascosto): il tetto riparte da qui
            clearTimeout(timer);
            timer = setTimeout(finish, WAKE_IN_MAX);
        }
        if (e.animationName === 'ui-ink') {
            startInk();
        }
    };
    // ui-wake-alert finisce a 650ms (dopo ui-ink a 620ms): tenere .ui-wake-in fino alla fine evita troncamenti
    const onEnd = (e) => {
        if (e.target === el && e.animationName === 'ui-wake-alert') {
            finish();
        }
    };
    if (wakeStill()) {
        finish();
        return;
    }
    el.addEventListener('animationstart', onStart);
    el.addEventListener('animationend', onEnd);
    timer = setTimeout(finish, WAKE_IN_MAX); // un elemento che non anima (nascosto) non manda eventi
}

function makeScrollObserver() {
    scrollObserver?.disconnect();
    scrollObserver = new IntersectionObserver((entries) => entries.forEach((entry) => {
        if (!entry.isIntersecting || !entry.target.hasAttribute('data-ui-asleep')) {
            return;
        }
        scrollObserver.unobserve(entry.target);
        wakeIn(entry.target);
        if (!document.querySelector('[data-ui-asleep]')) {
            window.removeEventListener('scroll', wakeRest);
        }
    }), { rootMargin: wakeMargin() });
}

/** A fondo pagina (entro 48px) si accende ciò che resta: gli elementi in coda possono non arrivare mai alla linea. */
function wakeRest() {
    if (!isNearBottom()) {
        return;
    }
    document.querySelectorAll('[data-ui-asleep]').forEach((el) => {
        scrollObserver?.unobserve(el);
        wakeIn(el);
    });
    window.removeEventListener('scroll', wakeRest);
}

function bindWakeMQ() {
    if (wakeMQBound || !wakeMQ) {
        return;
    }
    wakeMQBound = true;
    wakeMQ.addEventListener('change', () => {
        if (typeof document === 'undefined' || reduced() || typeof IntersectionObserver === 'undefined') {
            return;
        }
        const asleep = document.querySelectorAll('[data-ui-asleep]');
        if (!asleep.length) {
            return;
        }
        makeScrollObserver();
        asleep.forEach((el) => scrollObserver.observe(el));
        wakeRest();
    });
}

/** Sotto la linea di accensione all'apertura → piatto e dato spento finché non la supera (una volta sola). */
export function holdBelow(container = document) {
    scrollObserver?.disconnect();
    if (typeof document === 'undefined') {
        return;
    }
    const root = container || document;
    window.removeEventListener('scroll', wakeRest);
    root.querySelectorAll('[data-ui-asleep]').forEach((el) => el.removeAttribute('data-ui-asleep'));
    if (motionStill() || motionMode() === 'open') {
        return;
    }
    markHosts(root);
    if (typeof IntersectionObserver === 'undefined') {
        return;
    }
    const h = window.innerHeight;
    if (isNearBottom()) {
        return; // pagina che non scorre o già a fondo pagina: niente da aspettare
    }
    makeScrollObserver();
    bindWakeMQ();
    let held = 0;
    root.querySelectorAll(WAKE_SCROLL).forEach((el) => {
        const r = el.getBoundingClientRect();
        // sidebar esclusa; basta il contenitore più esterno; tutto ciò che è visibile nella finestra iniziale si accende subito
        if (el.closest('.ui-sidebar') || el.parentElement?.closest('[data-ui-asleep]') || r.top < h) {
            return;
        }
        el.setAttribute('data-ui-asleep', '');
        syncTargets.forEach((t) => {
            if (el.contains(t.el)) {
                t.link(el);
            }
        });
        scrollObserver.observe(el);
        held++;
    });
    if (held) {
        window.addEventListener('scroll', wakeRest, { passive: true });
    }
}

// Durata animazione .ui-asleep (ui-sleep-ink 160ms + ui-sleep 260ms con 80ms delay = 340ms) + breve margine di assestamento
const SLEEP_MS = 350;
let sleepStartedAt = 0;
let currentComponent = null;
let currentPath = null;
let sleptInResolve = false;
let activeSleepScope = null;
let shellClassifier = null;
let scopeWakeCleanup = null;

// Attesa di un caricamento lento: vedi beginWait()
// qui il gesto è più lento e in due tempi, prima il dato e poi le forme: [data-ui-slow] in movimento.css
const WAIT_SLEEP_MS = 850;
const WAIT_WAKE_MAX = 2000;
const WAIT_LOADER_MS = 300; // tempo minimo a schermo dell'indicatore, così non lampeggia
let waitMs = 0;
let waitVisit = null;
let waitTimer = 0;
let loaderTimer = 0;
let loaderSince = 0;
let slowPage = false;

/** Che cosa aspetta: null | 'page' (contenuto a filo) | 'list' (elenco disattivato, [data-ui-wait-list]). */
export const waiting = ref(null);
/** Vero finché va mostrato l'indicatore di caricamento pagina. */
export const waitLoader = ref(false);
/** Vero se l'attesa è guidata da withInertiaSleep({ waitMs }). */
export const waitManaged = () => waitMs > 0;

function getPageScope() {
    return typeof document !== 'undefined' ? document.querySelector('[data-ui-page-scope]') : null;
}

function pathnameOf(url) {
    if (!url) {
        return typeof window !== 'undefined' ? window.location.pathname : '';
    }
    try {
        const base = typeof window !== 'undefined' ? window.location.origin : 'http://localhost';
        return new URL(String(url), base).pathname;
    } catch {
        return String(url).split('?')[0].split('#')[0];
    }
}

export function fallAsleep(scope = null) {
    if (typeof document === 'undefined' || wakeStill()) {
        return;
    }
    const root = document.documentElement;
    inkHeld = true; // la pagina che arriva aspetta il suo dato
    if (scope && scope !== root) {
        scopeWakeCleanup?.();
        activeSleepScope = scope;
        if (!scope.classList.contains('ui-asleep')) {
            markHosts(scope);
            sleepStartedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
            scope.classList.remove('ui-wake-in', 'ui-waking');
            scope.toggleAttribute('data-ui-slow', slowPage);
            scope.setAttribute('data-ui-asleep', '');
            scope.classList.add('ui-asleep');
        }
        return;
    }
    activeSleepScope = null; // se <main> è già a filo ci resta: riacceso qui, lampeggerebbe prima di lasciare la pagina
    if (!root.classList.contains('ui-asleep')) {
        markHosts();
        sleepStartedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
        root.classList.remove('ui-waking');
        root.classList.remove('ui-woke');
        root.classList.add('ui-asleep');
    }
}

/** Attende il completamento visivo di fallAsleep() (0ms se già trascorso o in reduced-motion). */
export function waitForSleep(minMs = SLEEP_MS) {
    if (typeof document === 'undefined' || wakeStill()) {
        return Promise.resolve();
    }
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const elapsed = sleepStartedAt ? now - sleepStartedAt : 0;
    const remaining = Math.max(0, minMs - elapsed);
    return remaining > 0 ? sleep(remaining) : Promise.resolve();
}

function wakeScope(scope) {
    scopeWakeCleanup?.();
    sleepStartedAt = 0;
    scope.classList.remove('ui-asleep', 'ui-wake-in', 'ui-waking');
    scope.removeAttribute('data-ui-asleep');
    if (wakeStill()) {
        scope.removeAttribute('data-ui-slow');
        markHosts(scope);
        releaseInk();
        releaseWoke();
        return;
    }
    markHosts(scope);
    void scope.offsetWidth;
    scope.classList.add('ui-wake-in', 'ui-waking');
    holdBelow(scope);

    const slow = scope.hasAttribute('data-ui-slow');
    const last = slow ? 'ui-ink' : 'ui-wake-alert'; // nell'attesa lenta il dato arriva dopo tutte le forme
    let finished = false;
    let inkDone = false;
    let timer = 0;
    const fireInk = () => {
        if (inkDone) {
            return;
        }
        inkDone = true;
        releaseInk();
    };
    const finish = () => {
        if (finished) {
            return;
        }
        finished = true;
        clearTimeout(timer);
        scope.removeEventListener('animationstart', onStart);
        scope.removeEventListener('animationend', onEnd);
        scopeWakeCleanup = null;
        settleClass(scope, 'ui-wake-in');
        scope.classList.remove('ui-waking');
        scope.removeAttribute('data-ui-slow');
        fireInk();
        releaseWoke();
    };
    const onStart = (e) => {
        if (e.target === scope && e.animationName === 'ui-ink') {
            fireInk();
        }
    };
    const onEnd = (e) => {
        if (e.target === scope && e.animationName === last) {
            finish();
        }
    };
    scopeWakeCleanup = () => {
        clearTimeout(timer);
        scope.removeEventListener('animationstart', onStart);
        scope.removeEventListener('animationend', onEnd);
        scopeWakeCleanup = null;
    };
    scope.addEventListener('animationstart', onStart);
    scope.addEventListener('animationend', onEnd);
    timer = setTimeout(finish, slow ? WAIT_WAKE_MAX : WAKE_IN_MAX);
}

export function wake(scope = null) {
    const root = document.documentElement;
    if (scope && scope !== root && scope.isConnected) {
        wakeScope(scope);
        return;
    }
    scopeWakeCleanup?.();
    const pageScope = getPageScope();
    if (pageScope) {
        pageScope.classList.remove('ui-asleep', 'ui-wake-in', 'ui-waking');
        pageScope.removeAttribute('data-ui-asleep');
        pageScope.removeAttribute('data-ui-slow');
    }
    if (root.dataset.uiWake === 'manual') {
        delete root.dataset.uiWake;
    }
    sleepStartedAt = 0;
    root.classList.remove('ui-asleep');
    root.style.animation = 'none';
    void root.offsetWidth; // riparte da capo
    root.style.animation = '';
    watchWake();
    holdBelow();
}

/**
 * Passaggio tra una pagina fuori dall'app (accesso) e una con la cornice: data-ui-passaggio="entra | esce"
 * su <html>, finché la pagina nuova non è accesa. Il gesto lo disegna il CSS nei keyframe ui-passaggio-*
 * (components/feritoia.css): qui se ne legge la durata, 0 se la pagina che si lascia non ne ha uno.
 */
function markPassage(direction) {
    if (wakeStill()) {
        return 0;
    }
    const root = document.documentElement;
    root.dataset.uiPassaggio = direction;
    whenWoke(() => {
        delete root.dataset.uiPassaggio;
    });
    const gestures = document.getAnimations().filter((a) => a.animationName?.startsWith('ui-passaggio'));
    return Math.max(0, ...gestures.map((a) => a.effect.getComputedTiming().endTime));
}

const sameVisit = (a, b) => Boolean(a && b) && (a === b || (a.id !== undefined && a.id === b.id));

/**
 * Attesa di un caricamento lento, attiva con withInertiaSleep({ waitMs }). Oltre waitMs il contenuto
 * di [data-ui-page-scope] va a filo e, se la pagina tarda ancora, compare l'indicatore. Chi ricarica la
 * stessa pagina con un elenco (ricerca, filtri, ordine) tiene il contenuto: si disattiva solo l'elenco.
 * Con movimento ridotto il contenuto sparisce e torna senza gesto (data-ui-wait).
 */
function beginWait(visit) {
    if (!waitMs || visit.prefetch || visit.async || visit.only?.length || visit.except?.length) {
        return;
    }
    clearTimeout(waitTimer);
    waitVisit = visit;
    if (slowPage) {
        return; // un'altra visita a pagina già a filo: resta così
    }
    waiting.value = null;
    waitTimer = setTimeout(() => {
        const scope = shellClassifier?.(currentComponent) ? getPageScope() : null;
        const samePath = (visit.method || 'get').toLowerCase() === 'get' && pathnameOf(visit.url) === currentPath;
        if (samePath && scope?.querySelector('[data-ui-wait-list]')) {
            waiting.value = 'list';
            return;
        }
        waiting.value = 'page';
        if (!scope) {
            waitLoader.value = true;
            return;
        }
        slowPage = true;
        scope.dataset.uiWait = '';
        scope.setAttribute('aria-busy', 'true');
        fallAsleep(scope);
        loaderTimer = setTimeout(() => {
            loaderSince = performance.now();
            waitLoader.value = true;
        }, wakeStill() ? 0 : WAIT_SLEEP_MS);
    }, waitMs);
}

/** La pagina nuova è pronta: finisce il gesto, rispetta il tempo minimo dell'indicatore e lo toglie. */
async function settleWait() {
    clearTimeout(waitTimer);
    if (!slowPage) {
        return;
    }
    if (!loaderSince) {
        clearTimeout(loaderTimer);
        await waitForSleep(WAIT_SLEEP_MS);
    } else {
        await sleep(Math.max(0, WAIT_LOADER_MS - (performance.now() - loaderSince)));
    }
    waitLoader.value = false;
}

function endWait() {
    clearTimeout(waitTimer);
    clearTimeout(loaderTimer);
    loaderSince = 0;
    slowPage = false;
    waiting.value = null;
    waitLoader.value = false;
    document.querySelectorAll('[data-ui-wait]').forEach((el) => {
        el.removeAttribute('data-ui-wait');
        el.removeAttribute('aria-busy');
    });
}

/**
 * Avvolge il resolver di createInertiaApp({ resolve }) per garantire lo spegnimento completo
 * (fallAsleep → attesa 280ms → swap DOM → wake) ad ogni cambio di pagina, inclusi redirect
 * da form POST (es. Login → Dashboard, Logout → Login, salvataggi) e avanti/indietro.
 * Se isShellPage(current) && isShellPage(next) e esiste [data-ui-page-scope] (<main>),
 * spegne e risveglia solo il contenuto di <main> lasciando fissa e accesa la cornice (sidebar).
 * Tra una pagina con la cornice e una senza segna il passaggio e ne aspetta il gesto (markPassage).
 * Con waitMs i caricamenti più lunghi di tanti ms si vedono, anche a pagine ferme (beginWait).
 */
export function withInertiaSleep(resolvePage, { sleepMs = SLEEP_MS, isShellPage = null, waitMs: slowAfter = 0 } = {}) {
    shellClassifier = isShellPage;
    waitMs = slowAfter;
    const resolve = async (name, page) => {
        const mod = await resolvePage(name, page);
        await settleWait();
        return mod;
    };
    return (name, page) => {
        const nextPath = pathnameOf(page?.url);
        if (currentComponent === null) {
            currentComponent = name;
            currentPath = nextPath;
            return resolve(name, page);
        }
        const samePage = name === currentComponent && nextPath === currentPath;
        const hasErrors = Object.keys(page?.props?.errors || {}).length > 0;
        if (samePage || hasErrors) {
            return resolve(name, page);
        }
        const pageScope = getPageScope();
        const fromShell = Boolean(isShellPage?.(currentComponent));
        const toShell = Boolean(isShellPage?.(name));
        sleptInResolve = true;
        fallAsleep(fromShell && toShell && pageScope ? pageScope : null);
        const passageMs = fromShell === toShell ? 0 : markPassage(toShell ? 'entra' : 'esce');
        return Promise.all([Promise.resolve(resolve(name, page)), waitForSleep(sleepMs), sleep(passageMs)]).then(([mod]) => mod);
    };
}

/**
 * Congeda lo splash iniziale (.ui-splash + .ui-drop-loader) appiattendolo a filo (.is-flat)
 * prima di chiamare wake(). Attende minMs e document.fonts.ready; in prefers-reduced-motion
 * rimuove lo splash e risveglia subito la pagina.
 */
export function releaseSplash(el, { minMs = 900 } = {}) {
    if (typeof document === 'undefined') {
        return;
    }
    const target = typeof el === 'string' ? document.querySelector(el) : el;
    if (!target) {
        if (document.documentElement.dataset.uiWake === 'manual') {
            wake();
        }
        return;
    }
    if (target.dataset.uiSplashReleasing) {
        return;
    }
    target.dataset.uiSplashReleasing = '1';
    if (wakeStill()) {
        target.remove();
        wake();
        return;
    }
    const wait = sleep(Math.max(0, minMs));
    Promise.all([wait, document.fonts?.ready]).then(() => {
        target.classList.add('is-flat');
        setTimeout(() => {
            wake();
            setTimeout(() => target.remove(), 420);
        }, 260);
    });
}

/**
 * Navigazione Inertia (eventi inertia:start / navigate / finish su document): si addormenta
 * alla partenza delle navigazioni GET verso una pagina diversa (in parallelo alla rete) e,
 * con withInertiaSleep(), completa lo spegnimento anche sui redirect POST (Login/Logout/form)
 * e su avanti/indietro del browser prima che la nuova pagina si risvegli.
 * Una sola volta anche con js/montagna.js.
 */
export function listenInertia() {
    if (typeof document === 'undefined' || globalThis.__uiPassaggi) {
        return;
    }
    globalThis.__uiPassaggi = true;
    let sleptFor = null;
    let firstPage = true; // il primo navigate è l'apertura: lì il risveglio è già partito
    let waking = false;
    const wakeLater = () => {
        const scope = activeSleepScope && activeSleepScope.isConnected ? activeSleepScope : null;
        const visit = waitVisit;
        sleptFor = null;
        sleptInResolve = false;
        activeSleepScope = null;
        waking = true;
        requestAnimationFrame(() => {
            waking = false;
            const superseded = waitVisit && waitVisit !== visit; // nel frattempo è partita un'altra visita
            if (superseded && slowPage) {
                activeSleepScope = scope; // la pagina resta a filo
                return;
            }
            wake(scope);
            if (!superseded) {
                endWait(); // altrimenti fermerebbe l'attesa della visita nuova
            }
        });
    };
    document.addEventListener('inertia:start', (e) => {
        const visit = e.detail?.visit || {};
        beginWait(visit);
        const method = (visit.method || 'get').toLowerCase();
        if (method !== 'get' || visit.prefetch || visit.async || visit.only?.length || visit.except?.length) {
            return;
        }
        const targetPath = pathnameOf(visit.url);
        if (currentPath !== null && targetPath === currentPath) {
            return; // filtro, ordinamento o paginazione sulla stessa pagina
        }
        sleptFor = visit;
        const pageScope = shellClassifier?.(currentComponent) ? getPageScope() : null;
        fallAsleep(pageScope);
    });
    // anche avanti/indietro del browser e redirect da POST
    document.addEventListener('inertia:navigate', (e) => {
        const page = e.detail?.page;
        if (page) {
            currentComponent = page.component ?? currentComponent;
            currentPath = pathnameOf(page.url);
        } else if (typeof window !== 'undefined') {
            currentPath = window.location.pathname;
        }
        const shouldWake = Boolean(sleptFor || sleptInResolve || slowPage || e.detail?.type === 'history');
        if (firstPage && !shouldWake) {
            firstPage = false;
            return;
        }
        firstPage = false;
        if (!shouldWake) {
            return; // errore di validazione o reload parziale sulla stessa pagina
        }
        if (!wakeStill() && !activeSleepScope) {
            document.documentElement.classList.remove('ui-woke');
        }
        wakeLater();
    });
    // visita finita senza cambio pagina (errori di validazione, annullata): si risveglia la stessa
    document.addEventListener('inertia:finish', (e) => {
        const visit = e.detail?.visit;
        const waited = sameVisit(visit, waitVisit);
        if ((sleptFor && visit === sleptFor) || (waited && slowPage && !waking)) {
            wakeLater();
        } else if (waited && !slowPage) {
            endWait();
        }
        if (waited) {
            waitVisit = null;
        }
    });
}
