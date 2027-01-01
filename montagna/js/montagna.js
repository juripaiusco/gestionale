/* ==========================================================================
   montagna.js 0.6.5 — comportamenti dei componenti, senza dipendenze.
   Tutto si attiva con attributi data-ui-*; chiamare Montagna.init(root)
   dopo aver inserito HTML dinamico (in Vue: onMounted).

   data-ui-toggle="dropdown"                 apre/chiude il .ui-dropdown padre (frecce, Home/Fine, Esc)
   data-ui-toggle="modal"     data-ui-target="#id"   apre un .ui-modal (<dialog> o div)
   data-ui-toggle="offcanvas" data-ui-target="#id"   apre un .ui-offcanvas
   data-ui-toggle="sidebar" [data-ui-target]        sotto i 1024px apre la .ui-sidebar come pannello
   data-ui-dismiss="modal|offcanvas|alert|toast"     chiude il contenitore
   data-ui-tabs (su .ui-tabs)                       tab con [data-ui-target] → pannello
   data-ui-count="1380" data-ui-dec="1"             conta all'ingresso in vista
   <select data-ui-combobox [multiple] [data-ui-creatable]>   ricerca + selezione
   <input data-ui-datepicker value="2026-12-24">      calendario italiano (valore ISO)
   data-ui-reveal                                   entra in dissolvenza
   data-ui-wordfill data-ui-dim="8"                 parole che si colorano scorrendo
   data-ui-theme-toggle                             alterna chiaro/scuro (salvato)
   data-ui-style-toggle                             alterna stile minimale/EVA (data-ui-style="eva")
   data-ui-wear-toggle                              alterna patina/usura EVA (off → subtle → heavy)
   Montagna.wake()                                   accensione (a filo → rilievo, alert, poi il dato)
   Montagna.sleep()                                  spegnimento (dato spento, poi tutto a filo); ai cambi di pagina Inertia è automatico
   Montagna.version                                  versione del framework
   data-ui-wake-scroll                              compare e si risveglia quando entra a schermo (card, kpi, tabelle… già incluse)
   ========================================================================== */
(function (global) {
  'use strict';
  if (typeof document === 'undefined' || global.Montagna?.init) return; // SSR o già caricato
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  // modalità di movimento della pagina: 'full' (completa) | 'open' (solo apertura) | 'off' (ferma)
  const motionMode = () => { const d = document.documentElement.dataset; return d.uiWake === 'off' || d.uiMotion === 'off' ? 'off' : d.uiMotion === 'open' ? 'open' : 'full'; };
  const still = () => reduce() || motionMode() === 'off';
  let uid = 0; // id univoci per aria-controls / aria-labelledby

  /* ---------------- comparsa e uscita "a filo della pagina" ----------------
     Chip, alert e toast. Gemello di vue/components/useMotion.js: se cambi uno, cambia l'altro.
     Comparsa: lo spazio si apre, poi la superficie lascia .is-flat e sale (o affonda nel
     suo incasso). Uscita: torna a filo, poi lo spazio si chiude e le vicine scorrono. */
  const EASE = 'cubic-bezier(.2, .7, .2, 1)', SPACE_MS = 260;
  const seconds = (el, name) => (parseFloat(getComputedStyle(el).getPropertyValue(name)) || 0) * 1000;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  // asse y (alert, toast): l'altezza si apre o si chiude e il contenuto sotto scorre col flusso
  function spaceFrames(el) {
    const cs = getComputedStyle(el), parent = el.parentElement ? getComputedStyle(el.parentElement) : null;
    const gap = parent && /flex|grid/.test(parent.display) ? parseFloat(parent.rowGap) || 0 : 0;
    const open = { height: el.offsetHeight + 'px', paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom, marginTop: cs.marginTop, marginBottom: cs.marginBottom };
    const shut = { height: '0px', paddingTop: '0px', paddingBottom: '0px', marginTop: '0px', marginBottom: '0px' };
    shut[el.nextElementSibling ? 'marginBottom' : 'marginTop'] = -gap + 'px'; // il gap da togliere sta dopo, o prima se è l'ultimo
    return { open, shut };
  }
  function animateSpace(el, from, to, clipMargin) {
    const keep = el.style.cssText;
    // in uscita taglia al bordo (il testo che sfuma non passa sotto le vicine);
    // in entrata lascia un margine all'ombra che sta crescendo
    Object.assign(el.style, { overflow: 'hidden', boxSizing: 'border-box', flexShrink: '0' });
    if (clipMargin) { el.style.overflow = 'clip'; el.style.overflowClipMargin = clipMargin; }
    return el.animate([from, to], { duration: SPACE_MS, easing: EASE }).finished.then(() => { el.style.cssText = keep; });
  }
  // asse x (chip in un campo che va a capo): FLIP delle vicine e dell'altezza del contenitore
  function flip(els, change) {
    const parent = els[0].parentElement, sibs = [...parent.children].filter((c) => !els.includes(c));
    const box = (n) => n.getBoundingClientRect();
    const before = sibs.map(box), hBefore = box(parent).height;
    change();
    const after = sibs.map(box), hAfter = box(parent).height;
    const runs = [];
    sibs.forEach((n, k) => {
      const dx = before[k].left - after[k].left, dy = before[k].top - after[k].top;
      if ((dx || dy) && after[k].width) runs.push(n.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: SPACE_MS, easing: EASE }).finished);
    });
    if (Math.abs(hAfter - hBefore) > .5) runs.push(parent.animate([{ boxSizing: 'border-box', height: hBefore + 'px' }, { boxSizing: 'border-box', height: hAfter + 'px' }], { duration: SPACE_MS, easing: EASE }).finished);
    return Promise.all(runs);
  }
  async function enterEl(el, axis = 'y') {
    if (reduce()) return;
    el.classList.add('is-flat');
    if (axis === 'x') return enterX(el);
    const { open, shut } = spaceFrames(el);
    const space = animateSpace(el, shut, open, '24px');
    await sleep(SPACE_MS * .5); // sale mentre lo spazio finisce di aprirsi
    if (!el._leaving) el.classList.remove('is-flat'); // chiuso mentre entrava: resta a filo
    await space;
  }
  // le chip aggiunte insieme entrano insieme: le vicine si misurano una volta, prima di tutte
  const pendingX = new Map();
  function enterX(el) {
    const parent = el.parentElement;
    return new Promise((resolve) => {
      let batch = pendingX.get(parent);
      if (!batch) {
        batch = { els: [], done: [] }; pendingX.set(parent, batch);
        queueMicrotask(async () => {
          pendingX.delete(parent);
          batch.els.forEach((e) => { e.style.display = 'none'; });
          const space = flip(batch.els, () => batch.els.forEach((e) => { e.style.display = ''; }));
          await sleep(SPACE_MS * .5);
          batch.els.forEach((e) => { if (!e._leaving) e.classList.remove('is-flat'); });
          await space;
          batch.done.forEach((r) => r());
        });
      }
      batch.els.push(el); batch.done.push(resolve);
    });
  }
  async function leaveEl(el, axis = 'y') {
    if (el._leaving) return el._leaving;
    el._leaving = (async () => {
      if (!reduce()) {
        el.classList.add('is-flat');
        if (axis === 'x') { await sleep(seconds(el, '--ui-dur-fast')); await flip([el], () => { el.style.display = 'none'; }); }
        else { await sleep(seconds(el, '--ui-dur-fast') * .6); const { open, shut } = spaceFrames(el); await animateSpace(el, open, shut); }
      }
      el.remove();
    })();
    return el._leaving;
  }

  /* ---------------- dropdown ----------------
     Menu di azioni: il trigger ha aria-haspopup/aria-expanded, le voci
     role="menuitem"; frecce, Home/Fine, Esc (torna al trigger), Tab chiude. */
  const toggleOf = (d) => d.querySelector('[data-ui-toggle="dropdown"]');
  function initDropdowns(root) {
    $$('.ui-dropdown', root).forEach((d) => {
      if (d._uiDrop) return; d._uiDrop = true;
      const t = toggleOf(d), menu = d.querySelector('.ui-dropdown-menu');
      if (t) { t.setAttribute('aria-haspopup', 'menu'); t.setAttribute('aria-expanded', String(d.classList.contains('is-open'))); }
      if (menu) {
        menu.id ||= 'ui-ddm-' + (++uid);
        menu.setAttribute('role', 'menu');
        if (t) {
          t.setAttribute('aria-controls', menu.id);
          if (!menu.hasAttribute('aria-labelledby')) { t.id ||= 'ui-dd-' + (++uid); menu.setAttribute('aria-labelledby', t.id); }
        }
        $$('.ui-dropdown-item', menu).forEach((i) => { i.setAttribute('role', 'menuitem'); i.tabIndex = -1; });
      }
      d.addEventListener('focusout', (e) => { if (d.classList.contains('is-open') && !d.contains(e.relatedTarget)) closeDropdowns(); });
    });
  }
  function closeDropdowns(except, refocus) {
    $$('.ui-dropdown.is-open').forEach((d) => {
      if (d === except) return;
      d.classList.remove('is-open');
      const t = toggleOf(d); t?.setAttribute('aria-expanded', 'false');
      if (refocus) t?.focus();
    });
  }
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-ui-toggle="dropdown"]');
    if (t) {
      const d = t.closest('.ui-dropdown');
      const open = !d.classList.contains('is-open');
      closeDropdowns(d);
      d.classList.toggle('is-open', open);
      t.setAttribute('aria-expanded', String(open));
      if (open) d.querySelector('.ui-dropdown-item')?.focus({ preventScroll: true });
      return;
    }
    if (!e.target.closest('.ui-dropdown-menu')) closeDropdowns();
    else {
      const item = e.target.closest('.ui-dropdown-item');
      if (item && !item.disabled && item.getAttribute('aria-disabled') !== 'true') closeDropdowns(null, true);
    }
  });
  document.addEventListener('keydown', (e) => {
    const trig = document.activeElement?.closest?.('[data-ui-toggle="dropdown"]');
    if (trig && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      const d = trig.closest('.ui-dropdown');
      if (d && !d.classList.contains('is-open')) {
        e.preventDefault();
        closeDropdowns(d);
        d.classList.add('is-open');
        trig.setAttribute('aria-expanded', 'true');
        const items = $$('.ui-dropdown-item:not(:disabled):not([aria-disabled="true"])', d);
        (e.key === 'ArrowUp' ? items[items.length - 1] : items[0])?.focus({ preventScroll: true });
        return;
      }
    }
    const openDd = document.activeElement?.closest?.('.ui-dropdown.is-open');
    const menu = document.activeElement?.closest?.('.ui-dropdown-menu');
    if (menu && ['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
      e.preventDefault();
      const items = $$('.ui-dropdown-item:not(:disabled):not([aria-disabled="true"])', menu), i = items.indexOf(document.activeElement);
      const next = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: items.length - 1 }[e.key];
      items[(next + items.length) % items.length]?.focus();
    }
    if (e.key !== 'Escape') return;
    // Esc nasconde il tooltip visibile (WCAG 1.4.13), poi il menu aperto, poi l'overlay
    const tip = [...document.querySelectorAll('[data-ui-tip]:not([data-ui-tip-hidden])')].find((t) => t.matches(':hover, :focus-within'));
    if (tip) { e.preventDefault(); e.stopPropagation(); hideTip(tip); return; }
    // Esc chiude prima il menu aperto, senza chiudere il modal che lo contiene
    if (openDd) { e.preventDefault(); e.stopPropagation(); closeDropdowns(null, true); return; }
    const top = stack[stack.length - 1];
    if (top && top.tagName !== 'DIALOG') { e.preventDefault(); closeOverlay(top); }
  });

  /* ---------------- modal & offcanvas ---------------- */
  let backdrop, stack = [];
  function getBackdrop() {
    if (!backdrop) { backdrop = document.createElement('div'); backdrop.className = 'ui-backdrop'; backdrop.addEventListener('click', () => closeOverlay()); document.body.appendChild(backdrop); }
    return backdrop;
  }
  // nome accessibile dal titolo interno (.ui-modal-title), se manca
  function labelOverlay(el) {
    if (el.hasAttribute('aria-label') || el.hasAttribute('aria-labelledby')) return;
    const title = el.querySelector('.ui-modal-title');
    if (title) { title.id ||= 'ui-ov-' + (++uid); el.setAttribute('aria-labelledby', title.id); }
  }
  function pruneStack() {
    stack = stack.filter((x) => x.isConnected);
    if (!stack.some((x) => x.tagName !== 'DIALOG')) backdrop?.classList.remove('is-open');
    if (!stack.length) document.documentElement.style.overflow = '';
  }
  function openOverlay(el, opener) {
    if (!el) return;
    pruneStack();
    el._opener = opener || document.activeElement;
    labelOverlay(el);
    if (el.tagName === 'DIALOG') { if (!el.open) el.showModal(); }
    else {
      // pannello <div>: semantica di dialog modale, focus intrappolato (vedi keydown Tab)
      el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
      getBackdrop().classList.toggle('is-panel', !el.classList.contains('ui-modal')); getBackdrop().classList.add('is-open'); el.classList.add('is-open'); el.setAttribute('aria-hidden', 'false');
    }
    if (opener?.dataset?.uiToggle === 'sidebar') opener.setAttribute('aria-expanded', 'true');
    if (!stack.includes(el)) stack.push(el);
    document.documentElement.style.overflow = 'hidden';
    setTimeout(() => (el.querySelector('[autofocus], input, select, textarea, button:not(.ui-close)') || el.querySelector('.ui-close'))?.focus(), 60);
    el.dispatchEvent(new CustomEvent('ui:open'));
  }
  function closeOverlay(el = stack[stack.length - 1]) {
    if (!el) return;
    if (el.tagName === 'DIALOG') el.close();
    else if (el.classList.contains('ui-sidebar')) {
      // la sidebar torna navigazione normale: niente aria-hidden, così resta leggibile sopra i 1024px
      el.classList.remove('is-open'); el.removeAttribute('role'); el.removeAttribute('aria-modal'); el.removeAttribute('aria-hidden');
      if (el._opener?.dataset?.uiToggle === 'sidebar') el._opener.setAttribute('aria-expanded', 'false');
    }
    else { el.classList.remove('is-open'); el.setAttribute('aria-hidden', 'true'); }
    stack = stack.filter((x) => x !== el && x.isConnected);
    if (!stack.some((x) => x.tagName !== 'DIALOG')) backdrop?.classList.remove('is-open');
    if (!stack.length) document.documentElement.style.overflow = '';
    el._opener?.focus?.();
    el.dispatchEvent(new CustomEvent('ui:close'));
  }
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-ui-toggle="modal"], [data-ui-toggle="offcanvas"], [data-ui-toggle="sidebar"]');
    if (t) { e.preventDefault(); openOverlay(document.querySelector(t.dataset.uiTarget || '.ui-app > .ui-sidebar'), t); return; }
    // sidebar aperta come pannello: un link la chiude
    const navOpen = e.target.closest('.ui-sidebar.is-open a[href]');
    if (navOpen) closeOverlay(navOpen.closest('.ui-sidebar'));
    const d = e.target.closest('[data-ui-dismiss]');
    if (d) {
      const kind = d.dataset.uiDismiss;
      const box = d.closest({ modal: '.ui-modal', offcanvas: '.ui-offcanvas', alert: '.ui-alert', toast: '.ui-toast' }[kind]);
      if (kind === 'alert' && box) leaveEl(box, 'y');
      else if (kind === 'toast' && box) dismissToast(box);
      else closeOverlay(box);
    }
  });
  // trappola del focus per i pannelli <div> (i <dialog> modali lo fanno da soli)
  const FOCUSABLE = 'a[href], button:not(:disabled), input:not(:disabled):not([type=hidden]), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';
  document.addEventListener('keydown', (e) => {
    const top = stack[stack.length - 1];
    if (e.key !== 'Tab' || !top || top.tagName === 'DIALOG') return;
    const f = $$(FOCUSABLE, top).filter((x) => x.offsetParent !== null);
    if (!f.length) { e.preventDefault(); return; }
    const first = f[0], last = f[f.length - 1];
    if (!top.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  // allargando la finestra oltre i 1024px la sidebar aperta come pannello si chiude
  matchMedia('(min-width: 1024px)').addEventListener('change', (m) => { if (m.matches) stack.filter((x) => x.classList.contains('ui-sidebar')).forEach((x) => closeOverlay(x)); });
  // <dialog> modal e offcanvas: Esc e clic sul fondo passano da closeOverlay (focus restituito, stack pulito)
  const ownDialog = (el) => el?.tagName === 'DIALOG' && el.matches('.ui-modal, .ui-offcanvas') && !el.hasAttribute('data-ui-vue');
  let downDialog = null;
  document.addEventListener('cancel', (e) => { if (ownDialog(e.target)) { e.preventDefault(); closeOverlay(e.target); } }, true);
  document.addEventListener('pointerdown', (e) => { downDialog = ownDialog(e.target) ? e.target : null; });
  document.addEventListener('click', (e) => { if (ownDialog(e.target) && downDialog === e.target) closeOverlay(e.target); downDialog = null; });

  /* ---------------- toast ---------------- */
  // la regione live esiste prima del primo messaggio, così viene annunciato;
  // danger/warning hanno in più role="alert" sul singolo toast (annuncio immediato)
  function toastHost() {
    let h = document.querySelector('.ui-toasts');
    if (!h) { h = document.createElement('div'); h.className = 'ui-toasts'; h.setAttribute('role', 'status'); h.setAttribute('aria-live', 'polite'); document.body.appendChild(h); }
    return h;
  }
  function dismissToast(t) { clearTimeout(t._timer); leaveEl(t, 'y'); }
  /** Montagna.toast('Ore registrate', { variant:'dark', timeout:5000, action:'Annulla', onAction(){…} })
      Il timer si ferma con il mouse sopra o il focus dentro. */
  function toast(message, { variant = '', timeout = 5000, html = false, action = '', onAction = null } = {}) {
    const t = document.createElement('div');
    t.className = 'ui-toast' + (variant ? ' ui-toast-' + variant : '');
    if (variant === 'danger' || variant === 'warning') t.setAttribute('role', 'alert');
    const span = document.createElement('span');
    if (html) span.innerHTML = message; else span.textContent = message;
    t.append(span);
    if (action) {
      const a = document.createElement('button');
      a.type = 'button'; a.className = 'ui-btn ui-btn-sm ' + (variant === 'dark' ? 'ui-btn-ghost' : 'ui-btn-soft'); a.textContent = action;
      a.addEventListener('click', () => { onAction?.(); dismissToast(t); });
      t.append(a);
    }
    const x = document.createElement('button');
    x.type = 'button'; x.className = 'ui-close'; x.setAttribute('aria-label', 'Chiudi'); x.dataset.uiDismiss = 'toast';
    x.innerHTML = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg>';
    t.append(x);
    toastHost().append(t);
    enterEl(t, 'y');
    if (timeout) {
      const arm = () => { clearTimeout(t._timer); t._timer = setTimeout(() => t.isConnected && dismissToast(t), timeout); };
      const hold = () => clearTimeout(t._timer);
      t.addEventListener('pointerenter', hold); t.addEventListener('focusin', hold);
      t.addEventListener('pointerleave', () => { if (!t.contains(document.activeElement)) arm(); });
      t.addEventListener('focusout', (e) => { if (!t.contains(e.relatedTarget) && !t.matches(':hover')) arm(); });
      arm();
    }
    return t;
  }

  /* ---------------- tabs / segmented ---------------- */
  function initTabs(root) {
    $$('[data-ui-tabs]', root).forEach((bar) => {
      if (bar._uiTabs) return; bar._uiTabs = true;
      const tabs = $$('[data-ui-target]', bar);
      bar.setAttribute('role', 'tablist');
      tabs.forEach((t) => {
        t.setAttribute('role', 'tab'); t.id ||= 'ui-tab-' + (++uid);
        const p = document.querySelector(t.dataset.uiTarget);
        if (p) { p.id ||= 'ui-panel-' + uid; t.setAttribute('aria-controls', p.id); p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', t.id); p.tabIndex = 0; }
      });
      const select = (tab) => {
        tabs.forEach((t) => {
          const on = t === tab;
          t.classList.toggle('is-active', on); t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
          const p = document.querySelector(t.dataset.uiTarget); if (p) p.hidden = !on;
        });
        bar.dispatchEvent(new CustomEvent('ui:change', { detail: { tab } }));
      };
      tabs.forEach((t) => t.addEventListener('click', (e) => { e.preventDefault(); select(t); }));
      bar.addEventListener('keydown', (e) => {
        const i = tabs.indexOf(document.activeElement); if (i < 0) return;
        const k = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (k === undefined) return;
        e.preventDefault();
        const n = tabs[(k + tabs.length) % tabs.length]; n.focus(); select(n);
      });
      select(tabs.find((t) => t.classList.contains('is-active')) || tabs[0]);
    });
  }

  /* ---------------- tessere e bottoni a stato ---------------- */
  document.addEventListener('click', (e) => {
    const t = e.target.closest('.ui-tile[data-ui-pressable], [data-ui-pressable]');
    if (!t) return;
    const on = t.getAttribute('aria-pressed') !== 'true';
    t.setAttribute('aria-pressed', String(on)); t.classList.toggle('is-off', !on);
  });

  /* ---------------- drop zone file ---------------- */
  function initDrop(root) {
    $$('.ui-drop', root).forEach((z) => {
      if (z._uiDrop) return; z._uiDrop = true;
      const input = z.querySelector('input[type=file]'), out = z.querySelector('[data-ui-files]');
      const show = (files) => { if (out) out.textContent = [...files].map((f) => f.name).join(', '); };
      ['dragenter', 'dragover'].forEach((ev) => z.addEventListener(ev, (e) => { e.preventDefault(); z.classList.add('is-over'); }));
      ['dragleave', 'drop'].forEach((ev) => z.addEventListener(ev, (e) => { e.preventDefault(); z.classList.remove('is-over'); }));
      z.addEventListener('drop', (e) => { if (input) { input.files = e.dataTransfer.files; show(input.files); input.dispatchEvent(new Event('change', { bubbles: true })); } });
      // dentro una <label> il clic apre già la scelta file: qui solo per i contenitori <div>
      z.addEventListener('click', (e) => { if (z.tagName !== 'LABEL' && e.target !== input) input?.click(); });
      input?.addEventListener('change', () => show(input.files));
    });
  }

  /* Linea di accensione allo scroll: su desktop (≥ 768px) il bordo superiore deve salire
     sopra il 65% della finestra (35% dal fondo), così il rilievo entra dove cade lo sguardo;
     su mobile (< 768px) resta all'80% (20% dal fondo). A fondo pagina (entro 48px) si accende ciò che resta. */
  const WAKE_LINE_DESKTOP = 0.35;
  const WAKE_LINE_MOBILE = 0.2;
  const WAKE_DESKTOP_MQ = '(min-width: 768px)';
  const WAKE_BOTTOM_BUFFER = 48;
  const wakeMQ = typeof matchMedia !== 'undefined' ? matchMedia(WAKE_DESKTOP_MQ) : null;
  const wakeLine = () => (wakeMQ?.matches ? WAKE_LINE_DESKTOP : WAKE_LINE_MOBILE);
  const wakeMargin = () => `0px 0px -${Math.round(wakeLine() * 100)}% 0px`;
  const isNearBottom = () => innerHeight + scrollY >= document.documentElement.scrollHeight - WAKE_BOTTOM_BUFFER;

  /* ---------------- conteggi, reveal, parole ---------------- */
  const ease = (t) => 1 - Math.pow(1 - t, 4);
  function countFormat(el) {
    const dec = +(el.dataset.uiDec || 0);
    return new Intl.NumberFormat(el.dataset.uiLocale || document.documentElement.lang || 'it-IT', { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: 'always' });
  }
  function count(el, dur = 1500) {
    const to = parseFloat(el.dataset.uiCount), from = parseFloat(el.dataset.uiFrom || 0);
    const fmt = countFormat(el);
    el._uiCounted = true;
    if (still()) { el.textContent = fmt.format(to); return; }
    const t0 = performance.now(); cancelAnimationFrame(el._raf);
    // il tempo del frame può precedere t0: senza il limite a 0 il primo frame mostrerebbe un numero negativo
    const f = (now) => { const p = Math.min(1, Math.max(0, (now - t0) / dur)); el.textContent = fmt.format(from + (to - from) * ease(p)); if (p < 1) el._raf = requestAnimationFrame(f); };
    el._raf = requestAnimationFrame(f);
  }
  let io;
  const pendingObs = new Set();
  function triggerObserved(el) {
    pendingObs.delete(el);
    io?.unobserve(el);
    if (el.hasAttribute('data-ui-reveal')) {
      el.classList.add('is-in');
      // in una sequenza basta il primo: i fratelli partono insieme, ognuno col suo scarto --ui-i
      if (el.parentElement?.hasAttribute('data-ui-stagger')) [...el.parentElement.children].forEach((c) => { if (c !== el && c.hasAttribute('data-ui-reveal') && !c.classList.contains('is-in')) triggerObserved(c); });
    }
    if (el.hasAttribute('data-ui-count') && !el._uiCounted) count(el);
    if (el.hasAttribute('data-ui-spark')) el.querySelector('.ui-spark')?.classList.add('is-in');
    if (el.hasAttribute('data-ui-scramble') && !el._uiScrambled) scramble(el);
    if (!pendingObs.size) global.removeEventListener('scroll', flushObservedAtBottom);
  }
  function flushObservedAtBottom() {
    if (!isNearBottom()) return;
    [...pendingObs].forEach((el) => {
      if (!el.isConnected) { pendingObs.delete(el); return; }
      const r = el.getBoundingClientRect();
      if (r.bottom > r.top && r.top < innerHeight && r.bottom > 0) triggerObserved(el);
    });
  }
  function makeRevealIO() {
    io?.disconnect();
    io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      triggerObserved(e.target);
    }), { threshold: 0.2, rootMargin: wakeMargin() });
  }
  function observer() {
    if (!io) makeRevealIO();
    return io;
  }
  function rebuildRevealIO() {
    if (!pendingObs.size) { io?.disconnect(); io = null; return; }
    makeRevealIO();
    [...pendingObs].forEach((el) => {
      if (!el.isConnected) pendingObs.delete(el);
      else io.observe(el);
    });
    flushObservedAtBottom();
  }
  // sparkline: data-ui-spark="3,5,4,8" → SVG con linea, area e punto finale (scala sui valori)
  function sparkSVG(values, { area = true, base = null } = {}) {
    const v = values.filter((n) => Number.isFinite(n));
    if (v.length < 2) return '';
    const W = 100, H = 30, P = 2;
    const lo = Math.min(...v, base ?? Infinity), hi = Math.max(...v, base ?? -Infinity), span = hi - lo || 1;
    const x = (i) => (i / (v.length - 1)) * W, y = (n) => P + (H - 2 * P) * (1 - (n - lo) / span);
    const pts = v.map((n, i) => `${x(i).toFixed(2)},${y(n).toFixed(2)}`);
    const last = pts[pts.length - 1].split(',');
    return `<svg class="ui-spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true" focusable="false">`
      + (base != null ? `<line class="ui-spark-base" x1="0" x2="${W}" y1="${y(base).toFixed(2)}" y2="${y(base).toFixed(2)}"/>` : '')
      + (area ? `<polygon class="ui-spark-area" points="0,${H} ${pts.join(' ')} ${W},${H}"/>` : '')
      + `<polyline class="ui-spark-line" points="${pts.join(' ')}"/>`
      + `<line class="ui-spark-dot" x1="${last[0]}" y1="${last[1]}" x2="${last[0]}" y2="${last[1]}"/></svg>`;
  }
  // decodifica da telemetria (come scrambleText di anime.js): i caratteri si fissano da sinistra a destra
  const GLYPHS = '0123456789ABCDEFHKLMNPRSTXZ#/+-';
  function scramble(el, dur = 900) {
    const text = el.dataset.uiScrambleText ?? (el.dataset.uiScrambleText = el.textContent);
    el._uiScrambled = true;
    if (still()) { el.textContent = text; return; }
    if (!el.hasAttribute('aria-label')) el.setAttribute('aria-label', text);
    const chars = [...text], t0 = performance.now(); cancelAnimationFrame(el._raf);
    const esc = (c) => c.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const f = (now) => {
      const p = Math.min(1, Math.max(0, (now - t0) / dur)), fixed = Math.floor(ease(p) * chars.length);
      el.innerHTML = chars.map((c, i) => (i < fixed || /\s/.test(c)) ? esc(c)
        : `<span class="ui-scr" aria-hidden="true">${GLYPHS[(Math.random() * GLYPHS.length) | 0]}</span>`).join('');
      if (p < 1) el._raf = requestAnimationFrame(f); else el.textContent = text;
    };
    el._raf = requestAnimationFrame(f);
  }
  function initObserve(root) {
    const obs = observer();
    // sequenza: ogni figlio data-ui-reveal di [data-ui-stagger] riceve il suo indice (max 12, poi tutti insieme)
    $$('[data-ui-stagger]', root).forEach((p) => {
      [...p.children].filter((c) => c.hasAttribute('data-ui-reveal')).forEach((c, i) => c.style.setProperty('--ui-i', Math.min(i, 12)));
    });
    $$('[data-ui-spark]', root).forEach((el) => {
      if (el._uiSpark) return; el._uiSpark = true;
      const base = el.dataset.uiSparkBase;
      el.insertAdjacentHTML('beforeend', sparkSVG(el.dataset.uiSpark.split(/[ ,;]+/).map(Number), { area: el.dataset.uiSparkArea !== 'off', base: base != null && base !== '' ? +base : null }));
    });
    $$('[data-ui-scramble]', root).forEach((el) => el.classList.add('ui-scramble'));
    $$('[data-ui-reveal], [data-ui-count], [data-ui-spark], [data-ui-scramble]', root).forEach((el) => {
      if (el._uiObs) return;
      el._uiObs = true;
      if (still()) { triggerObserved(el); return; }
      // un contatore dentro una superficie spenta parte sincronizzato con l'ui-ink del contenitore (wakeIn)
      if (el.hasAttribute('data-ui-count') && el.closest('[data-ui-asleep]')) return;
      const r = el.getBoundingClientRect();
      if (r.bottom > r.top && (motionMode() === 'open' || (r.top >= 0 && r.bottom <= innerHeight) || (isNearBottom() && r.top < innerHeight && r.bottom > 0))) {
        // già a schermo: parte col dato della pagina, non mentre è ancora invisibile
        if (inkHeld && el.hasAttribute('data-ui-count')) el.textContent = countFormat(el).format(parseFloat(el.dataset.uiFrom || 0));
        whenPageInked(() => {
          // nel frattempo può essere finito sotto un contenitore spento: lo avvia il suo wakeIn
          if (el.hasAttribute('data-ui-count') && el.closest('[data-ui-asleep]')) return;
          triggerObserved(el);
        });
        return;
      }
      pendingObs.add(el);
      obs.observe(el);
    });
    if (pendingObs.size) global.addEventListener('scroll', flushObservedAtBottom, { passive: true });
  }

  let fills = [];
  function initWordfill(root) {
    $$('[data-ui-wordfill]', root).forEach((el) => {
      if (el._uiFill) return; el._uiFill = true;
      const dim = +(el.dataset.uiDim || 0);
      const words = el.textContent.trim().split(/\s+/);
      el.innerHTML = words.map((w, i) => `<span class="ui-w${i < dim ? ' is-dim' : ''}">${w.replace(/</g, '&lt;')}</span>`).join(' ');
      fills.push(el); fillIO()?.observe(el); queueFill();
    });
  }
  // un solo calcolo per frame: prima tutte le letture di layout, poi le scritture
  // lo scroll si ascolta solo mentre almeno un paragrafo è a schermo (niente letture di layout a pagina ferma altrove)
  let fillQueued = false, fillObs = null;
  const fillsOn = new Set();
  function fillIO() {
    if (fillObs || !('IntersectionObserver' in global)) return fillObs;
    fillObs = new IntersectionObserver((es) => {
      es.forEach((e) => (e.isIntersecting ? fillsOn.add(e.target) : fillsOn.delete(e.target)));
      if (fillsOn.size) global.addEventListener('scroll', queueFill, { passive: true });
      else global.removeEventListener('scroll', queueFill);
      queueFill(); // anche all'uscita: il paragrafo resta col riempimento finale corretto
    }, { rootMargin: '25% 0px' });
    return fillObs;
  }
  function queueFill() { if (!fillQueued && fills.length) { fillQueued = true; requestAnimationFrame(fillWords); } }
  function fillWords() {
    fillQueued = false;
    fills = fills.filter((el) => { if (el.isConnected) return true; fillObs?.unobserve(el); fillsOn.delete(el); return false; });
    const vh = innerHeight;
    const lit = fills.map((el) => {
      const r = el.getBoundingClientRect();
      return Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
    });
    fills.forEach((el, k) => {
      const ws = el.querySelectorAll('.ui-w'), n = Math.round(lit[k] * ws.length * 1.08);
      ws.forEach((w, i) => w.classList.toggle('is-on', i < n));
    });
  }
  if (!('IntersectionObserver' in global)) addEventListener('scroll', queueFill, { passive: true });

  /* ---------------- tema ---------------- */
  const THEME_KEY = 'ui-theme';
  // i bottoni data-ui-theme-toggle dicono se il tema scuro è attivo (aria-pressed)
  function syncThemeToggles() {
    const dark = (document.documentElement.dataset.uiTheme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark';
    $$('[data-ui-theme-toggle]').forEach((b) => b.setAttribute('aria-pressed', String(dark)));
  }
  function setTheme(t) {
    if (t) document.documentElement.dataset.uiTheme = t; else delete document.documentElement.dataset.uiTheme;
    try { t ? localStorage.setItem(THEME_KEY, t) : localStorage.removeItem(THEME_KEY); } catch (_) { /* storage non disponibile */ }
    syncThemeToggles();
  }
  try { const saved = localStorage.getItem(THEME_KEY); if (saved) document.documentElement.dataset.uiTheme = saved; } catch (_) { /* storage non disponibile */ }
  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-ui-theme-toggle]')) return;
    const cur = document.documentElement.dataset.uiTheme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    setTheme(cur === 'dark' ? 'light' : 'dark');
  });

  /* ---------------- stagione ----------------
     Senza data-ui-stagione su <html> vale quella di oggi. Bottoni: data-ui-stagione-set="inverno | … | auto".
     setStagione() accetta un nome, una data (es. il periodo filtrato) o null = oggi. Non si salva: la decide la data.
     Gemello di vue/components/useStagione.js. */
  const STAGIONI = ['inverno', 'primavera', 'estate', 'autunno'];
  // dal primo giorno di dicembre, marzo, giugno e settembre
  const stagioneDi = (data = new Date()) => STAGIONI[Math.floor(((new Date(data).getMonth() + 1) % 12) / 3)];
  function syncStagione() {
    const cur = document.documentElement.dataset.uiStagione;
    $$('[data-ui-stagione-set]').forEach((b) => { const on = b.dataset.uiStagioneSet === cur; b.setAttribute('aria-pressed', String(on)); b.classList.toggle('is-active', on); });
  }
  function setStagione(s) {
    document.documentElement.dataset.uiStagione = STAGIONI.includes(s) ? s : stagioneDi(s && s !== 'auto' ? s : undefined);
    syncStagione();
  }
  if (!document.documentElement.dataset.uiStagione) setStagione(null);
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-ui-stagione-set]'); if (b) setStagione(b.dataset.uiStagioneSet); });

  /* ---------------- movimento (completa / solo apertura / ferma) ----------------
     Bottoni: data-ui-motion-set="full | open | off". La scelta resta nel browser;
     prefers-reduced-motion vince sempre. Gemello di setMotion() in vue/components/useMotion.js. */
  const MOTION_KEY = 'ui-motion';
  function syncMotionButtons() {
    const cur = motionMode();
    $$('[data-ui-motion-set]').forEach((b) => { const on = b.dataset.uiMotionSet === cur; b.setAttribute('aria-pressed', String(on)); b.classList.toggle('is-active', on); });
  }
  function setMotion(m) {
    const root = document.documentElement, keep = m === 'open' || m === 'off';
    if (keep) root.dataset.uiMotion = m; else delete root.dataset.uiMotion;
    try { keep ? localStorage.setItem(MOTION_KEY, m) : localStorage.removeItem(MOTION_KEY); } catch (_) { /* storage non disponibile */ }
    syncMotionButtons();
    wake(); // si vede subito com'è: la pagina si riforma, o resta ferma
    if (m !== 'full') [...pendingObs].forEach(triggerObserved);
  }
  try { const m = localStorage.getItem(MOTION_KEY); if (m === 'open' || m === 'off') document.documentElement.dataset.uiMotion = m; } catch (_) { /* storage non disponibile */ }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-ui-motion-set]'); if (b) setMotion(b.dataset.uiMotionSet); });

  /* ---------------- stile (minimale / EVA / EVA completo) ---------------- */
  function syncStyleToggles() {
    const cur = document.documentElement.dataset.uiStyle || '';
    const isEva = cur === 'eva' || cur === 'eva-full';
    $$('[data-ui-style-toggle]').forEach((b) => b.setAttribute('aria-pressed', String(isEva)));
  }
  function setStyle(s) {
    if (s === 'eva' || s === 'eva-full') document.documentElement.dataset.uiStyle = s;
    else delete document.documentElement.dataset.uiStyle;
    syncStyleToggles();
  }
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-ui-style-toggle]');
    if (!btn) return;
    const mode = btn.dataset.uiStyleToggle === 'full' ? 'eva-full' : 'eva';
    setStyle(document.documentElement.dataset.uiStyle === mode ? 'minimal' : mode);
  });

  /* ---------------- patina e usura EVA (off / subtle / heavy) ---------------- */
  function syncWearToggles() {
    const cur = document.documentElement.dataset.uiWear || '';
    const isOn = cur === 'subtle' || cur === 'heavy';
    $$('[data-ui-wear-toggle]').forEach((b) => {
      b.setAttribute('aria-pressed', String(isOn));
      if (b.dataset.uiWearLabel !== undefined || !b.dataset.uiWearStatic) {
        const base = b.dataset.uiWearLabel || (b.dataset.uiWearLabel = b.textContent.trim());
        b.textContent = cur === 'heavy' ? `${base} · forte` : cur === 'subtle' ? `${base} · lieve` : base;
      }
    });
  }
  function setWear(w) {
    if (w === 'subtle' || w === 'heavy') document.documentElement.dataset.uiWear = w;
    else delete document.documentElement.dataset.uiWear;
    syncWearToggles();
  }
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-ui-wear-toggle]');
    if (!btn) return;
    const cur = document.documentElement.dataset.uiWear || '';
    const fixed = btn.dataset.uiWearToggle;
    if (fixed === 'subtle' || fixed === 'heavy') {
      setWear(cur === fixed ? 'off' : fixed);
      return;
    }
    setWear(cur === '' ? 'subtle' : cur === 'subtle' ? 'heavy' : 'off');
  });

  /* ---------------- strumenti ----------------
     Quadrante: <div class="ui-gauge" data-ui-gauge="14.4" data-max="20" data-redzone=".8" data-unit="h" data-decimals="1">
     Valvole:   <div class="ui-nixie" data-ui-nixie="126" data-digits="4">
     Il markup lo scrive init(); per cambiare valore Montagna.gauge(el, v) e Montagna.nixie(el, v).
     Gemelli di quadrante() e contatore() in vue/components/strumenti.js. */
  const NUM = new Intl.NumberFormat('it-IT', { maximumFractionDigits: 2 });
  /* Contenuto dell'svg. Passo «tondo» che divide la scala in 4-6 parti, con cinque tacche fini per parte;
     numeri fuori dall'arco, come sui voltmetri da pannello: l'ago non li copre mai. */
  function quadrante(max, redzone) {
    const grezzo = max / 5, base = 10 ** Math.floor(Math.log10(grezzo));
    const passo = [1, 2, 2.5, 5, 10].map((k) => k * base).find((k) => k >= grezzo * 0.99);
    const numeri = Array.from({ length: Math.floor(max / passo + 1e-6) + 1 }, (_, i) => NUM.format(i * passo));
    const ang = (v) => ((v / max) * 240 - 120) * Math.PI / 180;
    const pt = (v, d) => [100 + d * Math.sin(ang(v)), 100 - d * Math.cos(ang(v))].map((n) => n.toFixed(2));
    /* ingombro del numero verso il centro: ognuno tocca lo stesso cerchio esterno (84), la scala parte sotto il più largo */
    const mezzo = (t, i) => Math.abs(Math.sin(ang(i * passo))) * t.length * 4.1 + Math.abs(Math.cos(ang(i * passo))) * 5.3;
    const r = Math.min(...numeri.map((t, i) => 84 - 2 * mezzo(t, i))) - 2.5, punta = 104 - r;
    const arco = (a, b, d) => `M${pt(a, d)}A${d},${d} 0 ${((b - a) / max) * 240 > 180 ? 1 : 0} 1 ${pt(b, d)}`;
    const tacche = (quali, da, a) => Array.from({ length: Math.floor((max / passo) * 5 + 1e-6) + 1 }, (_, i) => i).filter((i) => (i % 5 === 0) === quali)
      .map((i) => `M${pt((i * passo) / 5, da)}L${pt((i * passo) / 5, a)}`).join('');
    return '<g class="ui-gauge-print">'
      + (redzone < 1 ? `<path class="ui-gauge-red" d="${arco(max * redzone, max, r - 4.4)}"/>` : '')
      + `<path class="ui-gauge-scale" d="${arco(0, max, r)}"/><path class="ui-gauge-ticks" d="${tacche(false, r, r - 6.5)}"/><path class="ui-gauge-ticks is-major" d="${tacche(true, r + 0.5, r - 10)}"/>`
      + numeri.map((t, i) => { const [x, y] = pt(i * passo, 84 - mezzo(t, i)); return `<text x="${x}" y="${y}">${t}</text>`; }).join('') + '</g>'
      /* ombra ferma dalla parte della luce, poi l'ago a due facce con il contrappeso */
      + `<g class="ui-gauge-cast"><path class="ui-gauge-needle" d="M100,${punta}L102.5,92L102,115A4.4,4.4 0 1 1 98,115L97.5,92Z"/></g>`
      + `<g class="ui-gauge-needle"><path class="is-left" d="M100,${punta}L97.4,92L98,115A4.4,4.4 0 0 0 100,123.3Z"/><path class="is-right" d="M100,${punta}L102.6,92L102,115A4.4,4.4 0 0 1 100,123.3Z"/></g>`;
  }
  /* rulli del contatore, in numero fisso con gli zeri davanti: bastano fino al doppio del massimo.
     I decimali stanno su rullo chiaro; se il valore ne ha di più si aggiunge un rullo, non si arrotonda */
  function contatore(value, max, decimali) {
    const testo = new Intl.NumberFormat('it-IT', { minimumIntegerDigits: String(Math.trunc(max * 2)).length, minimumFractionDigits: decimali, maximumFractionDigits: Math.max(decimali, 2), useGrouping: false }).format(value);
    const virgola = testo.indexOf(',');
    return [...testo].map((c, i) => ({ c, tipo: c === ',' ? 'is-comma' : virgola >= 0 && i > virgola ? 'is-dec' : '' }));
  }
  function gauge(el, value) {
    const max = parseFloat(el.dataset.max || 100), red = parseFloat(el.dataset.redzone || 0.8), unit = el.dataset.unit || '';
    if (!(max > 0)) return;
    if (value === undefined) value = parseFloat(el.dataset.uiGauge) || 0;
    if (!el.querySelector('svg')) {
      el.innerHTML = `<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">${quadrante(max, red)}</svg><span class="ui-gauge-val" aria-hidden="true"></span><span class="ui-gauge-of" aria-hidden="true"></span>`;
      el.querySelector('.ui-gauge-of').textContent = `su ${NUM.format(max)} ${unit}`.trim();
    }
    const clamp = Math.max(0, Math.min(max, value));
    el.style.setProperty('--value', clamp / max);
    const rulli = el.querySelector('.ui-gauge-val');
    rulli.innerHTML = contatore(value, max, parseInt(el.dataset.decimals ?? 1, 10)).map(({ c, tipo }) => `<i class="${tipo}">${c}</i>`).join('');
    rulli.classList.toggle('is-over', value > max);
    el.setAttribute('role', 'meter'); el.setAttribute('aria-valuemin', 0); el.setAttribute('aria-valuemax', max); el.setAttribute('aria-valuenow', clamp);
    el.setAttribute('aria-valuetext', `${NUM.format(value)} su ${NUM.format(max)} ${unit}`.trim());
  }
  /* dentro ogni tubo le dieci cifre accese: se ne vede una */
  const VALVOLA = `<span class="ui-nixie-tube">${Array.from({ length: 10 }, (_, n) => `<i style="--n:${n}"></i>`).join('')}</span>`;
  function nixie(el, value) {
    if (value === undefined) value = parseFloat(el.dataset.uiNixie) || 0;
    const v = Math.max(0, Math.round(value)), cifre = String(v), n = Math.max(1, parseInt(el.dataset.digits || 4, 10), cifre.length);
    while (el.children.length < n) el.insertAdjacentHTML('afterbegin', VALVOLA);
    const off = el.children.length - cifre.length; // zeri iniziali spenti
    [...el.children].forEach((t, i) => {
      t.style.setProperty('--i', el.children.length - 1 - i);
      [...t.children].forEach((c, d) => c.classList.toggle('is-on', i >= off && +cifre[i - off] === d));
    });
    el.dataset.testo = NUM.format(v);
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', `${el.dataset.label || el.getAttribute('aria-label') || 'Totale'}: ${NUM.format(v)}`);
  }
  function initStrumenti(root) {
    root.querySelectorAll('[data-ui-gauge]').forEach((el) => gauge(el));
    root.querySelectorAll('[data-ui-nixie]').forEach((el) => nixie(el));
  }

  /* ---------------- combobox ----------------
     <select data-ui-combobox [multiple] [data-ui-creatable] [data-ui-placeholder="…"]>
     Il <select> resta nel form (nascosto) e viene tenuto in sincronia. */
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const norm = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function highlightText(raw, q) {
    if (!q) return esc(raw);
    const chars = [...String(raw)], normChars = chars.map((ch) => norm(ch));
    const idx = normChars.join('').indexOf(q);
    if (idx < 0) return esc(raw);
    let pos = 0, start = 0, end = chars.length;
    for (let k = 0; k < chars.length; k++) {
      if (pos === idx) start = k;
      pos += normChars[k].length;
      if (pos >= idx + q.length) { end = k + 1; break; }
    }
    return `${esc(chars.slice(0, start).join(''))}<mark>${esc(chars.slice(start, end).join(''))}</mark>${esc(chars.slice(end).join(''))}`;
  }
  function initCombobox(root) {
    $$('select[data-ui-combobox]', root).forEach((sel) => {
      if (sel._uiCombo) return; sel._uiCombo = true;
      const multi = sel.multiple, creatable = sel.hasAttribute('data-ui-creatable');
      const id = 'ui-cb-' + (++uid);
      const box = document.createElement('div');
      box.className = 'ui-combobox' + (multi ? ' is-multiple' : '') + (sel.disabled ? ' is-disabled' : '');
      box.innerHTML = `<div class="ui-combobox-control"><input class="ui-combobox-input" role="combobox" aria-expanded="false" aria-autocomplete="list" aria-controls="${id}" autocomplete="off" placeholder="${esc(sel.dataset.uiPlaceholder || 'Cerca…')}"${sel.disabled ? ' disabled' : ''}><span class="ui-combobox-caret"></span></div><div class="ui-popup"><ul class="ui-listbox" role="listbox" id="${id}"${multi ? ' aria-multiselectable="true"' : ''}></ul></div><span class="ui-sr-only" aria-live="polite"></span>`;
      sel.after(box); sel.hidden = true;
      const input = box.querySelector('input'), list = box.querySelector('.ui-listbox'), control = box.firstElementChild, live = box.lastElementChild;
      // etichetta: <label for="id"> oppure <label> che contiene il select (usa il suo testo .ui-form-label)
      if (sel.id) { input.id = sel.id + '-cb'; document.querySelector(`label[for="${sel.id}"]`)?.setAttribute('for', input.id); }
      const wrap = sel.closest('label'), cap = wrap?.querySelector('.ui-form-label, .ui-label');
      if (cap) { cap.id ||= id + '-label'; input.setAttribute('aria-labelledby', cap.id); list.setAttribute('aria-labelledby', cap.id); }
      else if (sel.getAttribute('aria-label')) { input.setAttribute('aria-label', sel.getAttribute('aria-label')); list.setAttribute('aria-label', sel.getAttribute('aria-label')); }
      let active = -1, shown = [];
      const opts = () => [...sel.options].filter((o) => o.value !== '');
      const label = (o) => o.textContent.trim();
      // chip per valore: si creano solo quelle nuove e si tolgono solo quelle deselezionate,
      // così compare (o esce) soltanto l'etichetta che cambia
      let chipsReady = false;
      function renderChips() {
        if (!multi) { const o = sel.selectedOptions[0]; if (document.activeElement !== input) input.value = o && o.value !== '' ? label(o) : ''; return; }
        const want = new Set([...sel.selectedOptions].map((o) => o.value));
        const have = new Map($$(':scope > .ui-chip', control).filter((c) => !c._leaving).map((c) => [c.dataset.value, c]));
        have.forEach((c, v) => { if (!want.has(v)) leaveEl(c, 'x'); });
        [...sel.selectedOptions].forEach((o) => {
          if (have.has(o.value)) return;
          const c = document.createElement('span'); c.className = 'ui-chip'; c.dataset.value = o.value;
          c.innerHTML = `${esc(label(o))}<button type="button" aria-label="Rimuovi ${esc(label(o))}"><svg viewBox="0 0 10 10" stroke="currentColor" stroke-width="1.5"><path d="M2 2l6 6M8 2 2 8"/></svg></button>`;
          c.querySelector('button').onclick = (e) => { e.stopPropagation(); o.selected = false; changed(); };
          control.insertBefore(c, input);
          if (chipsReady) enterEl(c, 'x');
        });
        chipsReady = true;
      }
      function render() {
        const q = norm(input.value.trim());
        const all = opts();
        shown = all.filter((o) => !q || norm(label(o)).includes(q) || (multi === false && o.selected && input.value === label(o)));
        if (!multi && sel.selectedOptions[0] && input.value === label(sel.selectedOptions[0])) shown = all;
        const html = shown.map((o, i) => {
          const m = o.dataset.meta ? `<span class="ui-option-meta">${esc(o.dataset.meta)}</span>` : '';
          const hl = highlightText(label(o), q);
          return `<li class="ui-option" role="option" id="${id}-${i}" aria-selected="${o.selected}"${o.disabled ? ' aria-disabled="true"' : ''}><span>${hl}</span>${m}</li>`;
        });
        const exact = all.some((o) => norm(label(o)) === q);
        if (creatable && q && !exact) html.push(`<li class="ui-option is-create" role="option" id="${id}-new">Aggiungi «${esc(input.value.trim())}»</li>`);
        list.innerHTML = html.join('') || '<li class="ui-listbox-empty">Nessun risultato</li>';
        live.textContent = box.classList.contains('is-open') ? (html.length ? `${html.length} risultati` : 'Nessun risultato') : '';
        setActive(findEnabled(Math.max(active, 0), 1));
      }
      function findEnabled(from, dir) {
        const items = list.querySelectorAll('.ui-option');
        for (let s = 0; s < items.length; s++) {
          const idx = (from + s * dir + items.length) % items.length;
          if (items[idx].getAttribute('aria-disabled') !== 'true') return idx;
        }
        return -1;
      }
      function setActive(i) {
        const items = list.querySelectorAll('.ui-option');
        items.forEach((li, k) => li.classList.toggle('is-active', k === i));
        active = i;
        if (items[i]) { input.setAttribute('aria-activedescendant', items[i].id); items[i].scrollIntoView({ block: 'nearest' }); } else input.removeAttribute('aria-activedescendant');
      }
      function open() { if (box.classList.contains('is-open')) return; box.classList.add('is-open'); input.setAttribute('aria-expanded', 'true'); active = 0; render(); }
      function close() { box.classList.remove('is-open'); input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); if (multi) input.value = ''; renderChips(); }
      function changed() { sel.dispatchEvent(new Event('change', { bubbles: true })); renderChips(); if (box.classList.contains('is-open')) render(); }
      function pick(i) {
        const li = list.querySelectorAll('.ui-option')[i]; if (!li || li.getAttribute('aria-disabled') === 'true') return;
        if (li.classList.contains('is-create')) {
          const v = input.value.trim(), o = new Option(v, v, true, true); sel.add(o);
          sel.dispatchEvent(new CustomEvent('ui:create', { bubbles: true, detail: { value: v } }));
        } else {
          const o = shown[i];
          if (multi) o.selected = !o.selected; else { [...sel.options].forEach((x) => (x.selected = x === o)); }
        }
        if (multi) { input.value = ''; changed(); input.focus(); } else { changed(); input.value = label(sel.selectedOptions[0]); close(); }
      }
      control.addEventListener('mousedown', (e) => { if (e.target !== input) { e.preventDefault(); input.focus(); open(); } });
      input.addEventListener('focus', open);
      input.addEventListener('input', () => { active = 0; open(); render(); });
      input.addEventListener('blur', () => setTimeout(() => { if (!box.contains(document.activeElement)) close(); }, 120));
      list.addEventListener('mousedown', (e) => { e.preventDefault(); const li = e.target.closest('.ui-option'); if (li) pick([...list.querySelectorAll('.ui-option')].indexOf(li)); });
      list.addEventListener('mousemove', (e) => { const li = e.target.closest('.ui-option'); if (li && li.getAttribute('aria-disabled') !== 'true') setActive([...list.querySelectorAll('.ui-option')].indexOf(li)); });
      input.addEventListener('keydown', (e) => {
        const n = list.querySelectorAll('.ui-option').length;
        if (e.key === 'ArrowDown') { e.preventDefault(); open(); setActive(findEnabled(active + 1, 1)); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); open(); setActive(findEnabled(active - 1, -1)); }
        else if (e.key === 'Home' && box.classList.contains('is-open') && n) { e.preventDefault(); setActive(findEnabled(0, 1)); }
        else if (e.key === 'End' && box.classList.contains('is-open') && n) { e.preventDefault(); setActive(findEnabled(n - 1, -1)); }
        else if (e.key === 'Enter' && box.classList.contains('is-open')) { e.preventDefault(); pick(active); }
        else if (e.key === 'Escape' && box.classList.contains('is-open')) { e.preventDefault(); e.stopPropagation(); close(); }
        else if (e.key === 'Backspace' && multi && !input.value && sel.selectedOptions.length) { const o = [...sel.selectedOptions].pop(); o.selected = false; changed(); }
      });
      sel.addEventListener('change', renderChips);
      renderChips();
    });
  }

  /* ---------------- datepicker ----------------
     <input name="scadenza" value="2026-12-24" data-ui-datepicker [min] [max]>
     L'input originale resta (nascosto) con la data ISO; l'utente vede gg/mm/aaaa. */
  const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  const DOW = ['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom'];
  const DOW_FULL = ['lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato', 'domenica'];
  const pad2 = (n) => String(n).padStart(2, '0');
  const toISO = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const fromISO = (s) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); if (!m) return null;
    const d = new Date(+m[1], +m[2] - 1, +m[3]);
    return d.getFullYear() === +m[1] && d.getMonth() === +m[2] - 1 && d.getDate() === +m[3] ? d : null;
  };
  const toIT = (d) => (d ? `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}` : '');
  function fromIT(s) {
    const m = /^\s*(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2}|\d{4})\s*$/.exec(s || ''); if (!m) return null;
    const y = m[3].length === 2 ? 2000 + +m[3] : +m[3], d = new Date(y, +m[2] - 1, +m[1]);
    return d.getMonth() === +m[2] - 1 ? d : null;
  }
  const ICON_CAL = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><rect x="2.5" y="3.5" width="11" height="10" rx="2.5"/><path d="M2.5 7h11M5.5 2v3M10.5 2v3"/></svg>';
  const ICON_L = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3.5 5.5 8l4.5 4.5"/></svg>';
  const ICON_R = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.5 10.5 8 6 12.5"/></svg>';
  /** Costruisce il calendario dentro `el`; ritorna { render(viewDate) }. */
  function calendar(el, { get, set, min, max, onClose }) {
    let view = get() || new Date(); let focus = new Date(view);
    const titleId = 'ui-cal-' + (++uid);
    el.setAttribute('aria-labelledby', titleId); el.removeAttribute('aria-label');
    const same = (a, b) => a && b && a.toDateString() === b.toDateString();
    function render(keepFocus) {
      const y = view.getFullYear(), m = view.getMonth();
      const first = new Date(y, m, 1), start = new Date(y, m, 1 - ((first.getDay() + 6) % 7));
      const sel = get(), today = new Date();
      // griglia ARIA: righe (display: contents) di celle; aria-selected sulla cella, oggi = aria-current
      let cells = `<div class="ui-calendar-row" role="row">${DOW.map((d, k) => `<span class="ui-calendar-dow" role="columnheader" aria-label="${DOW_FULL[k]}">${d}</span>`).join('')}</div>`;
      for (let w = 0; w < 6; w++) {
        cells += '<div class="ui-calendar-row" role="row">';
        for (let k = 0; k < 7; k++) {
          const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + w * 7 + k);
          const iso = toISO(d), off = (min && iso < min) || (max && iso > max);
          const cls = ['ui-day', d.getMonth() !== m && 'is-outside', same(d, today) && 'is-today', (d.getDay() % 6 === 0) && 'is-weekend'].filter(Boolean).join(' ');
          cells += `<button type="button" role="gridcell" class="${cls}" data-iso="${iso}" aria-label="${d.getDate()} ${MESI[d.getMonth()]} ${d.getFullYear()}" aria-selected="${!!same(d, sel)}"${same(d, today) ? ' aria-current="date"' : ''} tabindex="${same(d, focus) ? 0 : -1}"${off ? ' disabled' : ''}>${d.getDate()}</button>`;
        }
        cells += '</div>';
      }
      const todayIso = toISO(today), todayOff = (min && todayIso < min) || (max && todayIso > max);
      el.innerHTML = `<div class="ui-calendar-head"><button type="button" class="ui-calendar-nav" data-nav="-1" aria-label="Mese precedente">${ICON_L}</button><span class="ui-calendar-title" id="${titleId}" aria-live="polite">${MESI[m]} ${y}</span><button type="button" class="ui-calendar-nav" data-nav="1" aria-label="Mese successivo">${ICON_R}</button></div><div class="ui-calendar-grid" role="grid" aria-labelledby="${titleId}">${cells}</div><div class="ui-calendar-foot"><button type="button" data-act="today"${todayOff ? ' disabled' : ''}>Oggi</button><button type="button" data-act="clear">Cancella</button></div>`;
      if (keepFocus === true) el.querySelector('.ui-day[tabindex="0"]')?.focus();
      else if (keepFocus) el.querySelector(keepFocus)?.focus();
    }
    // tiene il focus dentro min/max: le frecce non finiscono su giorni disabilitati
    const clamp = (d) => { const iso = toISO(d); return min && iso < min ? fromISO(min) : max && iso > max ? fromISO(max) : d; };
    const inRange = (d) => { if (!d) return true; const iso = toISO(d); return (!min || iso >= min) && (!max || iso <= max); };
    el.addEventListener('click', (e) => {
      const nav = e.target.closest('[data-nav]'), day = e.target.closest('.ui-day'), act = e.target.closest('[data-act]');
      if (nav) { view = new Date(view.getFullYear(), view.getMonth() + +nav.dataset.nav, 1); focus = new Date(view); render(`[data-nav="${nav.dataset.nav}"]`); }
      if (day && !day.disabled) { set(fromISO(day.dataset.iso)); onClose(true); }
      if (act?.dataset.act === 'today' && inRange(new Date())) { set(new Date()); onClose(true); }
      if (act?.dataset.act === 'clear') { set(null); onClose(true); }
    });
    el.addEventListener('keydown', (e) => {
      if (!e.target.classList.contains('ui-day')) { if (e.key === 'Escape') onClose(true); return; }
      const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
      if (step) { e.preventDefault(); focus = new Date(focus.getFullYear(), focus.getMonth(), focus.getDate() + step); }
      else if (e.key === 'Home') { e.preventDefault(); focus = new Date(focus.getFullYear(), focus.getMonth(), focus.getDate() - ((focus.getDay() + 6) % 7)); }
      else if (e.key === 'End') { e.preventDefault(); focus = new Date(focus.getFullYear(), focus.getMonth(), focus.getDate() + (6 - ((focus.getDay() + 6) % 7))); }
      else if (e.key === 'PageUp' || e.key === 'PageDown') { e.preventDefault(); focus = new Date(focus.getFullYear(), focus.getMonth() + (e.key === 'PageUp' ? -1 : 1), focus.getDate()); }
      else if (e.key === 'Escape') { onClose(true); return; }
      else return;
      focus = clamp(focus);
      view = new Date(focus.getFullYear(), focus.getMonth(), 1); render(true);
    });
    return { render(d, keepFocus) { view = new Date((d || get() || new Date()).getFullYear(), (d || get() || new Date()).getMonth(), 1); focus = d || get() || new Date(); render(keepFocus); } };
  }
  function initDatepicker(root) {
    $$('input[data-ui-datepicker]', root).forEach((src) => {
      if (src._uiDate) return; src._uiDate = true;
      const box = document.createElement('div'); box.className = 'ui-datepicker';
      const hid = 'ui-dp-' + (++uid);
      box.innerHTML = `<span class="ui-input-group"><input class="ui-input" inputmode="numeric" placeholder="gg/mm/aaaa" autocomplete="off" aria-describedby="${hid}-fmt"><button type="button" class="ui-datepicker-toggle" aria-label="Apri calendario" aria-haspopup="dialog" aria-expanded="false" aria-controls="${hid}-cal">${ICON_CAL}</button></span><span class="ui-sr-only" id="${hid}-fmt">Formato gg/mm/aaaa</span><span class="ui-feedback" id="${hid}-err" role="alert" hidden>Data non valida: scrivi gg/mm/aaaa.</span><div class="ui-popup ui-calendar" id="${hid}-cal" role="dialog"></div>`;
      src.after(box); src.type = 'hidden';
      const vis = box.querySelector('.ui-input'), btn = box.querySelector('.ui-datepicker-toggle'), pop = box.querySelector('.ui-calendar');
      const group = box.querySelector('.ui-input-group'), err = box.querySelector('.ui-feedback');
      const invalid = (on, msg) => {
        if (msg) err.textContent = msg;
        group.classList.toggle('is-invalid', on); err.hidden = !on;
        if (on) { vis.setAttribute('aria-invalid', 'true'); vis.setAttribute('aria-describedby', `${hid}-fmt ${hid}-err`); }
        else { vis.removeAttribute('aria-invalid'); vis.setAttribute('aria-describedby', `${hid}-fmt`); }
      };
      const inRange = (d) => { if (!d) return true; const iso = toISO(d); return (!src.min || iso >= src.min) && (!src.max || iso <= src.max); };
      if (src.id) { vis.id = src.id + '-dp'; document.querySelector(`label[for="${src.id}"]`)?.setAttribute('for', vis.id); }
      if (src.required) vis.required = true;
      if (src.disabled) { vis.disabled = true; btn.disabled = true; group.classList.add('is-disabled'); }
      const get = () => fromISO(src.value);
      const set = (d) => { src.value = d ? toISO(d) : ''; vis.value = toIT(d); invalid(false); src.dispatchEvent(new Event('change', { bubbles: true })); };
      const close = (refocus) => { box.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); if (refocus) vis.focus(); };
      // Esc dentro il calendario non deve chiudere anche il modal che lo contiene
      pop.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); } });
      const cal = calendar(pop, { get, set, min: src.min, max: src.max, onClose: close });
      const open = (focusDay) => { box.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); cal.render(get(), focusDay); };
      vis.value = toIT(get());
      btn.addEventListener('click', () => (box.classList.contains('is-open') ? close() : open(true)));
      vis.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') { e.preventDefault(); open(true); }
        if (e.key === 'Escape' && box.classList.contains('is-open')) { e.preventDefault(); e.stopPropagation(); close(); }
        if (e.key === 'Enter') {
          const d = fromIT(vis.value);
          if (d && inRange(d)) { e.preventDefault(); set(d); close(); }
          else if (d) { e.preventDefault(); invalid(true, 'Data fuori dall’intervallo consentito.'); }
        }
      });
      // data scritta a mano non valida o fuori intervallo: resta nel campo con un messaggio
      vis.addEventListener('change', () => {
        const d = fromIT(vis.value);
        if (!vis.value.trim()) set(null);
        else if (!d) invalid(true, 'Data non valida: scrivi gg/mm/aaaa.');
        else if (!inRange(d)) invalid(true, 'Data fuori dall’intervallo consentito.');
        else set(d);
      });
      box._uiCloseDate = close;
      box.addEventListener('focusout', (e) => { if (box.classList.contains('is-open') && !box.contains(e.relatedTarget)) close(); });
    });
  }
  // un solo listener delegato per tutti i datepicker (evita leak in navigazione SPA/Inertia)
  document.addEventListener('pointerdown', (e) => {
    $$('.ui-datepicker.is-open').forEach((box) => { if (!box.contains(e.target)) box._uiCloseDate?.(); });
  });

  /* ---------------- tooltip: testo come descrizione accessibile ---------------- */
  function hideTip(t) {
    t.setAttribute('data-ui-tip-hidden', '');
    const show = () => { t.removeAttribute('data-ui-tip-hidden'); t.removeEventListener('mouseleave', show); t.removeEventListener('focusout', show); };
    t.addEventListener('mouseleave', show); t.addEventListener('focusout', show);
  }
  function initTips(root) {
    $$('[data-ui-tip]', root).forEach((t) => {
      if (t.dataset.uiTipReady) return;
      t.dataset.uiTipReady = '1';
      const target = t.matches(FOCUSABLE) ? t : t.querySelector(FOCUSABLE);
      if (!target) return;
      const d = document.createElement('span');
      d.className = 'ui-sr-only'; d.id = `ui-tip-${++uid}`; d.textContent = t.dataset.uiTip;
      // fuori dal bersaglio, altrimenti il testo entrerebbe nel suo nome accessibile
      if (target === t) t.after(d); else t.append(d);
      target.setAttribute('aria-describedby', [target.getAttribute('aria-describedby'), d.id].filter(Boolean).join(' '));
    });
  }

  /* ---------------- risveglio e addormentamento ----------------
     L'animazione è solo CSS (tokens.css, ui-wake su :root). Qui si spengono le transizioni
     mentre gira: la profondità cambia a ogni frame e farebbe ripartire le transizioni di
     box-shadow dei componenti, che inseguirebbero il valore in ritardo.
     fallAsleep() (Montagna.sleep) riporta tutto a filo insieme (.ui-asleep); wake() fa risvegliare la pagina.
     Ai cambi di pagina Inertia (eventi inertia:start / inertia:navigate su document)
     si addormenta e si risveglia da solo. Ciò che al risveglio è sotto la linea resta
     a filo e si accende (sale, poi compare il dato) al 65% su desktop e all'80% su mobile.
     WAKE_SCROLL: tutto ciò che ha forma propria (superfici, controlli, badge…): sale in --ui-bg,
     poi colore e testo arrivano col dato. CONTAINERS e FORMS sono ripetuti in tokens.css
     (regola del dato): se cambi un elenco, cambia gli altri.
     Gemello di vue/components/useMotion.js. */
  const WAKE_SCROLL = '[data-ui-wake-scroll], .ui-card, .ui-raised, .ui-raised-sm, .ui-sunken, .ui-sunken-lg, .ui-chart-well, .ui-dish, .ui-orb, .ui-kpi, .ui-stats, .ui-telemetry, .ui-telemetry-inline, .ui-screen, .ui-screen-keys, .ui-table-wrap, .ui-tiles, .ui-list, .ui-pill-panel, .ui-segmented, .ui-fieldset, .ui-field, .ui-input-group, .ui-input, .ui-select, .ui-textarea, .ui-check, .ui-switch, .ui-range, .ui-drop, .ui-combobox, .ui-datepicker, .ui-btn, .ui-btn-group, .ui-btn-niche, .ui-btn-cluster, .ui-close, .ui-alert, .ui-label-hazard, .ui-accordion, .ui-dataplate, .ui-group-frame, .ui-timeline, .ui-steps, .ui-empty, .ui-calendar, .ui-tabs, .ui-pagination, .ui-progress, .ui-tag, .ui-badge-round, .ui-satellite, .ui-hazard, .ui-ring, .ui-spinner, .ui-skeleton, .ui-drop-loader, .ui-dial, .ui-gauge, .ui-nixie, .ui-segbar, .ui-led, .ui-bars, .ui-badge, .ui-chip, .ui-avatar, .ui-brand:not(:has(img)), .ui-engraved, .ui-mark';
  // contenitori del dato: i loro figli senza forma propria sfumano col dato
  const CONTAINERS = '[data-ui-page-scope], [data-ui-wake-scroll], .ui-card, .ui-raised, .ui-raised-sm, .ui-sunken, .ui-sunken-lg, .ui-chart-well, .ui-dish, .ui-kpi, .ui-stats, .ui-telemetry, .ui-telemetry-inline, .ui-screen, .ui-screen-keys, .ui-table-wrap, .ui-tiles, .ui-list, .ui-pill-panel, .ui-alert, .ui-label-hazard, .ui-accordion, .ui-dataplate, .ui-group-frame, .ui-timeline, .ui-steps, .ui-empty, .ui-calendar, .ui-field, .ui-fieldset';
  // forme: salgono e non sfumano
  const FORMS = `${WAKE_SCROLL}, .ui-tile, .ui-empty-mark`;
  const hasLooseText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
  /* Segna con data-ui-host i contenitori puri dentro i contenitori del dato: contengono una
     forma e niente testo sciolto. La regola del dato (tokens.css) li attraversa, così sfuma
     solo ciò che non ha forma e un bottone in una riga sale invece di comparire in dissolvenza. */
  function markHosts(scope = document) {
    $$('[data-ui-host]', scope).forEach((el) => el.removeAttribute('data-ui-host'));
    const visit = (el) => {
      for (const c of el.children) {
        if (c.matches(FORMS) || c.hasAttribute('data-ui-reveal') || !c.querySelector(FORMS) || hasLooseText(c)) continue;
        c.setAttribute('data-ui-host', '');
        visit(c);
      }
    };
    if (scope.matches?.(CONTAINERS)) visit(scope);
    $$(CONTAINERS, scope).forEach(visit);
  }
  let wakeRun = null, scrollIO = null;
  // toglie le classi di accensione mantenendo transition: none sul commit dei valori nativi (evita una transizione spuria di 350ms)
  function settleClass(el, removeCls, addCls) {
    el.classList.add('ui-wake-settle');
    if (removeCls) el.classList.remove(removeCls);
    if (addCls) el.classList.add(addCls);
    void el.offsetWidth;
    el.classList.remove('ui-wake-settle');
  }
  // fine dell'accensione allo scroll: le classi si tolgono a tutti insieme, un solo ricalcolo per frame
  const settleQueue = new Set();
  function flushSettle() {
    const els = [...settleQueue];
    settleQueue.clear();
    els.forEach((el) => { el.classList.add('ui-wake-settle'); el.classList.remove('ui-wake-in'); });
    void document.documentElement.offsetWidth;
    els.forEach((el) => el.classList.remove('ui-wake-settle'));
  }
  function settleLater(el) {
    if (!settleQueue.size) requestAnimationFrame(flushSettle);
    settleQueue.add(el);
  }
  // .ui-wake-in dura 650ms; senza animazione (movimento ridotto, colori forzati: utilities.css) si chiude subito
  const WAKE_IN_MAX = 900;
  const wakeStill = () => still() || matchMedia('(forced-colors: active)').matches;
  /* Il dato della pagina: contatori e reveal già a schermo aspettano che compaia il dato
     (animationstart di ui-ink su :root), altrimenti conterebbero mentre sono ancora
     invisibili. fallAsleep() e watchWake() trattengono, l'ui-ink del risveglio rilascia. */
  let inkHeld = false;
  const inkWaiters = new Set();
  function releaseInk() {
    inkHeld = false;
    const fns = [...inkWaiters];
    inkWaiters.clear();
    fns.forEach((fn) => fn());
  }
  function whenPageInked(fn) {
    if (inkHeld) inkWaiters.add(fn); else fn();
  }
  // rilascia quando parte l'ui-ink di questo risveglio (subito se è già partito)
  function armInk(run) {
    const root = document.documentElement;
    const go = () => { root.removeEventListener('animationstart', onStart); if (wakeRun === run) releaseInk(); };
    const onStart = (e) => { if (e.target === root && e.animationName === 'ui-ink') go(); };
    if (run.playState === 'running' && run.currentTime >= (run.effect?.getTiming().delay || 0)) { go(); return; }
    root.addEventListener('animationstart', onStart);
    run.finished.then(go, go);
  }
  function watchWake() {
    const root = document.documentElement;
    if (root.dataset.uiWake === 'manual' && !wakeStill()) { root.classList.remove('ui-woke'); inkHeld = true; return; }
    const run = root.getAnimations?.().find((a) => a.animationName === 'ui-ink' && a.playState !== 'finished');
    if (!run) { settleClass(root, 'ui-waking', 'ui-woke'); releaseInk(); return; } // niente risveglio: contenuto libero
    root.classList.remove('ui-woke');
    root.classList.add('ui-waking');
    wakeRun = run;
    inkHeld = true;
    armInk(run);
    // un risveglio riavviato annulla il precedente: solo l'ultimo toglie la classe
    const done = () => { if (wakeRun === run) settleClass(root, 'ui-waking', 'ui-woke'); };
    run.finished.then(done, done);
  }
  function wakeIn(el) {
    markHosts(el); // il contenuto può essere cambiato mentre aspettava
    el.removeAttribute('data-ui-asleep');
    el.classList.add('ui-wake-in');
    // contatori annidati: staccati dall'observer autonomo, portati a from mentre ink=0 e avviati quando parte ui-ink
    const nestedCounts = $$('[data-ui-count]', el).filter((c) => !c._uiCounted);
    nestedCounts.forEach((c) => {
      pendingObs.delete(c);
      io?.unobserve(c);
      c._uiObs = true;
      if (!reduce()) c.textContent = countFormat(c).format(parseFloat(c.dataset.uiFrom || 0));
    });
    if (!pendingObs.size) global.removeEventListener('scroll', flushObservedAtBottom);
    let inkFired = false;
    const startInk = () => {
      if (inkFired) return;
      inkFired = true;
      nestedCounts.forEach((c) => { if (!c._uiCounted) count(c); });
    };
    // niente getAnimations(): forzerebbe un ricalcolo dello stile per ogni elemento acceso
    // (a fondo pagina se ne accendono centinaia insieme). Bastano gli eventi, più un tetto.
    let timer = 0, finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      el.removeEventListener('animationstart', onStart);
      el.removeEventListener('animationend', onEnd);
      settleLater(el);
      startInk();
    };
    const onStart = (e) => {
      if (e.target !== el) return;
      // partita in ritardo (era nascosto): il tetto riparte da qui
      if (e.animationName === 'ui-wake') { clearTimeout(timer); timer = setTimeout(finish, WAKE_IN_MAX); }
      if (e.animationName === 'ui-ink') startInk();
    };
    // ui-wake-alert finisce a 650ms (dopo ui-ink a 620ms): tenere .ui-wake-in fino alla fine evita troncamenti
    const onEnd = (e) => { if (e.target === el && e.animationName === 'ui-wake-alert') finish(); };
    if (wakeStill()) { finish(); return; }
    el.addEventListener('animationstart', onStart);
    el.addEventListener('animationend', onEnd);
    timer = setTimeout(finish, WAKE_IN_MAX); // un elemento che non anima (nascosto) non manda eventi
  }
  function makeScrollIO() {
    scrollIO?.disconnect();
    scrollIO = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting || !en.target.hasAttribute('data-ui-asleep')) return;
      scrollIO.unobserve(en.target);
      wakeIn(en.target);
      if (!document.querySelector('[data-ui-asleep]')) global.removeEventListener('scroll', wakeRest);
    }), { rootMargin: wakeMargin() });
  }
  // sotto la linea di accensione all'apertura → piatto e dato spento finché non la supera (una volta sola).
  // A fondo pagina (entro 48px) si accende ciò che resta: gli elementi in coda possono non arrivare mai alla linea.
  function wakeRest() {
    if (!isNearBottom()) return;
    $$('[data-ui-asleep]').forEach((el) => { scrollIO?.unobserve(el); wakeIn(el); });
    global.removeEventListener('scroll', wakeRest);
  }
  function holdBelow() {
    scrollIO?.disconnect();
    global.removeEventListener('scroll', wakeRest);
    $$('[data-ui-asleep]').forEach((el) => el.removeAttribute('data-ui-asleep'));
    if (still() || motionMode() === 'open') return;
    markHosts();
    if (!('IntersectionObserver' in global)) return;
    const h = innerHeight;
    if (isNearBottom()) return; // pagina che non scorre o già a fondo pagina: niente da aspettare
    makeScrollIO();
    let held = 0;
    $$(WAKE_SCROLL).forEach((el) => {
      if (el.closest('.ui-sidebar') || el.parentElement?.closest('[data-ui-asleep]')) return; // sidebar esclusa; basta il contenitore più esterno
      const r = el.getBoundingClientRect();
      if (r.top < h) return; // tutto ciò che è visibile nella finestra iniziale si accende subito
      el.setAttribute('data-ui-asleep', '');
      // eventuali contatori già osservati dentro questo contenitore passano sotto il suo wakeIn
      $$('[data-ui-count]', el).forEach((c) => { if (!c._uiCounted) { pendingObs.delete(c); io?.unobserve(c); } });
      scrollIO.observe(el);
      held++;
    });
    if (held) global.addEventListener('scroll', wakeRest, { passive: true });
  }
  wakeMQ?.addEventListener('change', () => {
    const asleep = $$('[data-ui-asleep]');
    if (asleep.length && !reduce() && 'IntersectionObserver' in global) {
      makeScrollIO();
      asleep.forEach((el) => scrollIO.observe(el));
      wakeRest();
    }
    rebuildRevealIO();
  });
  function fallAsleep() {
    if (wakeStill()) return;
    inkHeld = true; // la pagina che arriva aspetta il suo dato
    const root = document.documentElement;
    root.classList.remove('ui-waking');
    root.classList.remove('ui-woke'); root.classList.add('ui-asleep');
  }
  function wake() {
    const root = document.documentElement;
    if (root.dataset.uiWake === 'manual') delete root.dataset.uiWake;
    root.classList.remove('ui-asleep');
    root.style.animation = 'none';
    void root.offsetWidth; // riparte da capo
    root.style.animation = '';
    watchWake();
    holdBelow();
  }
  /* Il risveglio CSS parte quando il foglio è analizzato, ma font, dati e contenuti resi
     da JS arrivano dopo: a primo disegno utile il rilievo sarebbe già a metà. Si tiene
     la pagina a filo (animazioni in pausa a tempo 0, il "backwards" la lascia piatta)
     finché DOM e font sono pronti, poi parte. Tetto di 1,2 s: mai pagina ferma a lungo. */
  (function holdUntilReady() {
    const root = document.documentElement;
    const runs = (root.getAnimations?.() || []).filter((a) => /^ui-(wake|ink|wake-alert)$/.test(a.animationName));
    if (!runs.length) return;
    runs.forEach((a) => { a.pause(); a.currentTime = 0; });
    let go = false;
    const start = () => { if (go) return; go = true; requestAnimationFrame(() => requestAnimationFrame(() => runs.forEach((a) => { a.currentTime = 0; a.play(); }))); };
    const dom = document.readyState === 'loading' ? new Promise((r) => document.addEventListener('DOMContentLoaded', r, { once: true })) : Promise.resolve();
    dom.then(() => document.fonts?.ready).then(start, start);
    setTimeout(start, 1200);
  })();
  watchWake();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', holdBelow); else holdBelow();

  // navigazione Inertia: si addormenta alla partenza, la nuova pagina si risveglia.
  // Ricaricamenti parziali (only/except), richieste asincrone e prefetch non toccano niente.
  // una sola volta anche se c'è pure il plugin Vue (useMotion.js)
  if (!global.__uiPassaggi) { global.__uiPassaggi = true; listenInertia(); }
  function listenInertia() {
  let sleptFor = null, firstPage = true; // il primo navigate è l'apertura: risveglio già partito
  document.addEventListener('inertia:start', (e) => {
    const v = e.detail?.visit || {};
    const m = (v.method || 'get').toLowerCase();
    if (m !== 'get' || v.prefetch || v.async || v.only?.length || v.except?.length) return;
    sleptFor = v; fallAsleep();
  });
  // anche avanti/indietro del browser, che non passa da inertia:start
  document.addEventListener('inertia:navigate', () => {
    const skip = firstPage && !sleptFor;
    firstPage = false;
    if (skip) return;
    sleptFor = null; requestAnimationFrame(wake);
  });
  // visita finita senza cambio pagina (errori di validazione, annullata): si risveglia la stessa
  document.addEventListener('inertia:finish', (e) => { if (sleptFor && e.detail?.visit === sleptFor) { sleptFor = null; requestAnimationFrame(wake); } });
  }

  function init(root = document) { initTips(root); initDropdowns(root); initTabs(root); initDrop(root); initCombobox(root); initDatepicker(root); initObserve(root); initWordfill(root); initStrumenti(root); if (root === document) { toastHost(); syncThemeToggles(); syncStyleToggles(); syncWearToggles(); syncMotionButtons(); syncStagione(); } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => init()); else init();

  global.Montagna = Object.assign(global.Montagna || {}, { version: '0.20.0', init, toast, open: openOverlay, close: closeOverlay, count, scramble, sparkSVG, gauge, nixie, setTheme, setStagione, stagioneDi, setMotion, motionMode, setStyle, setWear, wake, sleep: fallAsleep });
})(typeof window !== 'undefined' ? window : globalThis);
