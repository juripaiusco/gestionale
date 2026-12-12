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
 * Risveglio all'apertura (animazione CSS ui-wake su :root, vedi tokens.css):
 * mentre gira spegne le transizioni (.ui-waking), che altrimenti ripartirebbero a ogni
 * frame inseguendo la profondità. Gemello di watchWake in js/plancia.js.
 * Il plugin Vue lo chiama da solo; wake() riproduce il risveglio.
 */
let wakeRun = null;

export function watchWake() {
    if (typeof document === 'undefined') {
        return;
    }
    const root = document.documentElement;
    const run = root.getAnimations?.().find((a) => a.animationName === 'ui-wake-alert' && a.playState !== 'finished');
    if (!run) {
        return;
    }
    root.classList.add('ui-waking');
    wakeRun = run;
    // un risveglio riavviato annulla il precedente: solo l'ultimo toglie la classe
    const done = () => {
        if (wakeRun === run) {
            root.classList.remove('ui-waking');
        }
    };
    run.finished.then(done, done);
}

export function wake() {
    const root = document.documentElement;
    root.style.animation = 'none';
    void root.offsetWidth; // riparte da capo
    root.style.animation = '';
    watchWake();
}
