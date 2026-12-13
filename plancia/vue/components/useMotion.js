/**
 * Comparsa e uscita "a filo della pagina" per chip, alert e toast.
 * Gemello delle funzioni omonime in js/plancia.js: se cambi una, cambia l'altra.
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
 * ripartirebbero a ogni frame inseguendo la profondità. Gemello di js/plancia.js.
 * fallAsleep() (esportata come sleep) riporta tutto a filo insieme; wake() fa risvegliare la pagina; ciò che al
 * risveglio è sotto la linea di risveglio resta a filo col dato spento e si risveglia (sale,
 * poi compare il dato) quando è entrato di un quinto di schermo. WAKE_SCROLL: superfici (ripetute in tokens.css: se cambi una, cambia le altre) più i controlli dei form, che salgono ma non sfumano. Il plugin Vue chiama listenInertia(): a ogni cambio di pagina Inertia si
 * addormenta e la nuova pagina si risveglia.
 */
/**
 * Linea di risveglio: un elemento si risveglia (e un numero conta) quando il suo bordo
 * superiore sale sopra l'80% dello schermo, cioè quando è entrato di circa un quinto,
 * così l'utente lo vede accadere. Usata anche da UiCountUp e vReveal.
 */
export const WAKE_LINE = 0.2;
export const WAKE_MARGIN = `0px 0px -${WAKE_LINE * 100}% 0px`;
const WAKE_SCROLL = '[data-ui-wake-scroll], .ui-card, .ui-raised, .ui-raised-sm, .ui-sunken, .ui-sunken-lg, .ui-dish, .ui-kpi, .ui-stats, .ui-table-wrap, .ui-tiles, .ui-list, .ui-pill-panel, .ui-segmented, .ui-field, .ui-input-group, .ui-input, .ui-select, .ui-textarea, .ui-check, .ui-switch, .ui-range, .ui-drop, .ui-combobox, .ui-datepicker, .ui-btn, .ui-btn-group, .ui-close, .ui-alert, .ui-accordion, .ui-timeline, .ui-steps, .ui-empty, .ui-calendar, .ui-tabs, .ui-pagination, .ui-progress, .ui-ring, .ui-dial, .ui-bars, .ui-badge, .ui-chip, .ui-avatar, .ui-mark';
let wakeRun = null;
let scrollObserver = null;

export function watchWake() {
    if (typeof document === 'undefined') {
        return;
    }
    const root = document.documentElement;
    const run = root.getAnimations?.().find((a) => a.animationName === 'ui-ink' && a.playState !== 'finished');
    if (!run) {
        root.classList.add('ui-woke'); // niente risveglio: contenuto libero
        return;
    }
    root.classList.remove('ui-woke');
    root.classList.add('ui-waking');
    wakeRun = run;
    // un risveglio riavviato annulla il precedente: solo l'ultimo toglie la classe
    const done = () => {
        if (wakeRun === run) {
            root.classList.remove('ui-waking');
            root.classList.add('ui-woke');
        }
    };
    run.finished.then(done, done);
}

function wakeIn(el) {
    el.removeAttribute('data-ui-asleep');
    el.classList.add('ui-wake-in');
    const done = (e) => {
        if (e.target === el && e.animationName === 'ui-ink') {
            el.classList.remove('ui-wake-in');
            el.removeEventListener('animationend', done);
        }
    };
    el.addEventListener('animationend', done);
}

/** A fondo pagina si risveglia ciò che resta: un elemento in coda può non arrivare mai alla linea. */
function wakeRest() {
    if (window.innerHeight + window.scrollY < document.documentElement.scrollHeight - 4) {
        return;
    }
    document.querySelectorAll('[data-ui-asleep]').forEach((el) => {
        scrollObserver?.unobserve(el);
        fullObserver?.unobserve(el);
        wakeIn(el);
    });
    window.removeEventListener('scroll', wakeRest);
}

/** Sotto la linea di risveglio all'apertura → invisibile e piatto finché non la supera (una volta sola). */
let fullObserver = null;

export function holdBelow() {
    scrollObserver?.disconnect();
    fullObserver?.disconnect();
    if (typeof document === 'undefined' || reduced() || typeof IntersectionObserver === 'undefined') {
        return;
    }
    window.removeEventListener('scroll', wakeRest);
    const h = window.innerHeight;
    if (document.documentElement.scrollHeight <= h) {
        return; // la pagina non scorre: niente da aspettare
    }
    // si risveglia quando supera la linea, oppure quando è interamente a schermo
    // (un elemento basso in fondo allo schermo può non arrivare mai alla linea)
    const onSeen = (full) => (entries) => entries.forEach((entry) => {
        if (!entry.isIntersecting || (full && entry.intersectionRatio < 0.99) || !entry.target.hasAttribute('data-ui-asleep')) {
            return;
        }
        scrollObserver.unobserve(entry.target);
        fullObserver.unobserve(entry.target);
        wakeIn(entry.target);
        if (!document.querySelector('[data-ui-asleep]')) {
            window.removeEventListener('scroll', wakeRest);
        }
    });
    scrollObserver = new IntersectionObserver(onSeen(false), { rootMargin: WAKE_MARGIN });
    fullObserver = new IntersectionObserver(onSeen(true), { threshold: 0.99 });
    let held = 0;
    document.querySelectorAll(WAKE_SCROLL).forEach((el) => {
        const r = el.getBoundingClientRect();
        // basta il contenitore più esterno; già sopra la linea o tutto a schermo: niente attesa
        if (el.parentElement?.closest('[data-ui-asleep]') || r.top < h * (1 - WAKE_LINE) || r.bottom <= h) {
            return;
        }
        el.setAttribute('data-ui-asleep', '');
        scrollObserver.observe(el);
        fullObserver.observe(el);
        held++;
    });
    if (held) {
        window.addEventListener('scroll', wakeRest, { passive: true });
    }
}

export function fallAsleep() {
    if (typeof document === 'undefined' || reduced()) {
        return;
    }
    const root = document.documentElement;
    root.classList.remove('ui-waking');
    root.classList.remove('ui-woke'); root.classList.add('ui-asleep');
}

export function wake() {
    const root = document.documentElement;
    root.classList.remove('ui-asleep');
    root.style.animation = 'none';
    void root.offsetWidth; // riparte da capo
    root.style.animation = '';
    watchWake();
    holdBelow();
}

/**
 * Navigazione Inertia (eventi inertia:start / navigate / finish su document): si addormenta
 * alla partenza, la nuova pagina si risveglia. Ricaricamenti parziali (only/except),
 * richieste asincrone e prefetch non toccano niente. Una sola volta anche con js/plancia.js.
 */
export function listenInertia() {
    if (typeof document === 'undefined' || globalThis.__uiPassaggi) {
        return;
    }
    globalThis.__uiPassaggi = true;
    let sleptFor = null;
    let firstPage = true; // il primo navigate è l'apertura: lì il risveglio è già partito
    const wakeLater = () => {
        sleptFor = null;
        requestAnimationFrame(wake);
    };
    document.addEventListener('inertia:start', (e) => {
        const visit = e.detail?.visit || {};
        if (visit.prefetch || visit.async || visit.only?.length || visit.except?.length) {
            return;
        }
        sleptFor = visit;
        fallAsleep();
    });
    // anche avanti/indietro del browser, che non passa da inertia:start
    document.addEventListener('inertia:navigate', () => {
        if (firstPage && !sleptFor) {
            firstPage = false;

            return;
        }
        firstPage = false;
        wakeLater();
    });
    // visita finita senza cambio pagina (errori di validazione, annullata): si risveglia la stessa
    document.addEventListener('inertia:finish', (e) => {
        if (sleptFor && e.detail?.visit === sleptFor) {
            wakeLater();
        }
    });
}
