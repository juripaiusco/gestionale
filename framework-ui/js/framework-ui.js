/* ==========================================================================
   framework-ui.js — comportamenti dei componenti, senza dipendenze.
   Tutto si attiva con attributi data-ui-*; chiamare FrameworkUI.init(root)
   dopo aver inserito HTML dinamico (in Vue: onMounted).

   data-ui-toggle="dropdown"                 apre/chiude il .ui-dropdown padre
   data-ui-toggle="modal"     data-ui-target="#id"   apre un .ui-modal (<dialog> o div)
   data-ui-toggle="offcanvas" data-ui-target="#id"   apre un .ui-offcanvas
   data-ui-dismiss="modal|offcanvas|alert|toast"     chiude il contenitore
   data-ui-tabs (su .ui-tabs / .ui-segmented)       tab con [data-ui-target]
   data-ui-count="1380" data-ui-dec="1"             conta all'ingresso in vista
   <select data-ui-combobox [multiple] [data-ui-creatable]>   ricerca + selezione
   <input data-ui-datepicker value="2026-12-24">      calendario italiano (valore ISO)
   data-ui-reveal                                   entra in dissolvenza
   data-ui-wordfill data-ui-dim="8"                 parole che si colorano scorrendo
   data-ui-theme-toggle                             alterna chiaro/scuro (salvato)
   ========================================================================== */
(function (global) {
  'use strict';
  if (typeof document === 'undefined' || global.FrameworkUI?.init) return; // SSR o già caricato
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- dropdown ---------------- */
  function closeDropdowns(except) {
    $$('.ui-dropdown.is-open').forEach((d) => { if (d !== except) { d.classList.remove('is-open'); d.querySelector('[data-ui-toggle="dropdown"]')?.setAttribute('aria-expanded', 'false'); } });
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
    else if (e.target.closest('.ui-dropdown-item')) closeDropdowns();
  });
  document.addEventListener('keydown', (e) => {
    const menu = document.activeElement?.closest?.('.ui-dropdown-menu');
    if (menu && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault();
      const items = $$('.ui-dropdown-item', menu), i = items.indexOf(document.activeElement);
      items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
    }
    if (e.key === 'Escape') { closeDropdowns(); closeOverlay(); }
  });

  /* ---------------- modal & offcanvas ---------------- */
  let backdrop, stack = [];
  function getBackdrop() {
    if (!backdrop) { backdrop = document.createElement('div'); backdrop.className = 'ui-backdrop'; backdrop.addEventListener('click', () => closeOverlay()); document.body.appendChild(backdrop); }
    return backdrop;
  }
  function openOverlay(el, opener) {
    if (!el) return;
    el._opener = opener || document.activeElement;
    if (el.tagName === 'DIALOG') { el.showModal(); }
    else { getBackdrop().classList.add('is-open'); el.classList.add('is-open'); el.setAttribute('aria-hidden', 'false'); }
    stack.push(el);
    document.documentElement.style.overflow = 'hidden';
    setTimeout(() => el.querySelector('[autofocus], input, select, textarea, button:not(.ui-close)')?.focus(), 60);
    el.dispatchEvent(new CustomEvent('ui:open'));
  }
  function closeOverlay(el = stack[stack.length - 1]) {
    if (!el) return;
    if (el.tagName === 'DIALOG') el.close();
    else { el.classList.remove('is-open'); el.setAttribute('aria-hidden', 'true'); }
    stack = stack.filter((x) => x !== el);
    if (!stack.some((x) => x.tagName !== 'DIALOG')) backdrop?.classList.remove('is-open');
    if (!stack.length) document.documentElement.style.overflow = '';
    el._opener?.focus?.();
    el.dispatchEvent(new CustomEvent('ui:close'));
  }
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-ui-toggle="modal"], [data-ui-toggle="offcanvas"]');
    if (t) { e.preventDefault(); openOverlay(document.querySelector(t.dataset.uiTarget), t); return; }
    const d = e.target.closest('[data-ui-dismiss]');
    if (d) {
      const kind = d.dataset.uiDismiss;
      const box = d.closest({ modal: '.ui-modal', offcanvas: '.ui-offcanvas', alert: '.ui-alert', toast: '.ui-toast' }[kind]);
      if (kind === 'alert' && box) { box.style.transition = 'opacity .3s'; box.style.opacity = '0'; setTimeout(() => box.remove(), 300); }
      else if (kind === 'toast' && box) dismissToast(box);
      else closeOverlay(box);
    }
  });
  document.addEventListener('cancel', (e) => { if (e.target.classList?.contains('ui-modal') && !e.target.hasAttribute('data-ui-vue')) { e.preventDefault(); closeOverlay(e.target); } }, true);
  document.addEventListener('click', (e) => { if (e.target.tagName === 'DIALOG' && e.target.classList.contains('ui-modal') && !e.target.hasAttribute('data-ui-vue')) closeOverlay(e.target); });

  /* ---------------- toast ---------------- */
  function toastHost() {
    let h = document.querySelector('.ui-toasts');
    if (!h) { h = document.createElement('div'); h.className = 'ui-toasts'; h.setAttribute('role', 'status'); h.setAttribute('aria-live', 'polite'); document.body.appendChild(h); }
    return h;
  }
  function dismissToast(t) { t.classList.add('is-leaving'); setTimeout(() => t.remove(), 350); }
  /** FrameworkUI.toast('Salvato', {variant:'dark', timeout:4000}) */
  function toast(message, { variant = '', timeout = 4200, html = false } = {}) {
    const t = document.createElement('div');
    t.className = 'ui-toast' + (variant ? ' ui-toast-' + variant : '');
    const span = document.createElement('span');
    if (html) span.innerHTML = message; else span.textContent = message;
    t.append(span);
    const x = document.createElement('button');
    x.className = 'ui-close'; x.setAttribute('aria-label', 'Chiudi'); x.dataset.uiDismiss = 'toast';
    x.innerHTML = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg>';
    t.append(x);
    toastHost().append(t);
    if (timeout) setTimeout(() => t.isConnected && dismissToast(t), timeout);
    return t;
  }

  /* ---------------- tabs / segmented ---------------- */
  function initTabs(root) {
    $$('[data-ui-tabs]', root).forEach((bar) => {
      if (bar._uiTabs) return; bar._uiTabs = true;
      const tabs = $$('[data-ui-target]', bar);
      bar.setAttribute('role', 'tablist');
      const select = (tab) => {
        tabs.forEach((t) => {
          const on = t === tab;
          t.classList.toggle('is-active', on); t.setAttribute('aria-selected', String(on)); t.setAttribute('role', 'tab'); t.tabIndex = on ? 0 : -1;
          const p = document.querySelector(t.dataset.uiTarget); if (p) p.hidden = !on;
        });
        bar.dispatchEvent(new CustomEvent('ui:change', { detail: { tab } }));
      };
      tabs.forEach((t) => t.addEventListener('click', (e) => { e.preventDefault(); select(t); }));
      bar.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        const i = tabs.indexOf(document.activeElement); if (i < 0) return;
        const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length]; n.focus(); select(n);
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
      z.addEventListener('click', () => input?.click());
      input?.addEventListener('change', () => show(input.files));
    });
  }

  /* ---------------- conteggi, reveal, parole ---------------- */
  const ease = (t) => 1 - Math.pow(1 - t, 4);
  function count(el, dur = 1500) {
    const to = parseFloat(el.dataset.uiCount), from = parseFloat(el.dataset.uiFrom || 0), dec = +(el.dataset.uiDec || 0);
    const fmt = new Intl.NumberFormat(el.dataset.uiLocale || document.documentElement.lang || 'it-IT', { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: 'always' });
    if (reduce()) { el.textContent = fmt.format(to); return; }
    const t0 = performance.now(); cancelAnimationFrame(el._raf);
    const f = (now) => { const p = Math.min(1, (now - t0) / dur); el.textContent = fmt.format(from + (to - from) * ease(p)); if (p < 1) el._raf = requestAnimationFrame(f); };
    el._raf = requestAnimationFrame(f);
  }
  let io;
  function observer() {
    return io || (io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      if (e.target.hasAttribute('data-ui-reveal')) e.target.classList.add('is-in');
      if (e.target.hasAttribute('data-ui-count')) count(e.target);
      io.unobserve(e.target);
    }), { threshold: 0.2 }));
  }
  function initObserve(root) { $$('[data-ui-reveal], [data-ui-count]', root).forEach((el) => observer().observe(el)); }

  const fills = [];
  function initWordfill(root) {
    $$('[data-ui-wordfill]', root).forEach((el) => {
      if (el._uiFill) return; el._uiFill = true;
      const dim = +(el.dataset.uiDim || 0);
      const words = el.textContent.trim().split(/\s+/);
      el.innerHTML = words.map((w, i) => `<span class="ui-w${i < dim ? ' is-dim' : ''}">${w.replace(/</g, '&lt;')}</span>`).join(' ');
      fills.push(el); fillWords();
    });
  }
  function fillWords() {
    fills.forEach((el) => {
      const r = el.getBoundingClientRect(), vh = innerHeight, ws = el.querySelectorAll('.ui-w');
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
      const n = Math.round(p * ws.length * 1.08);
      ws.forEach((w, i) => w.classList.toggle('is-on', i < n));
    });
  }
  addEventListener('scroll', fillWords, { passive: true });

  /* ---------------- tema ---------------- */
  const THEME_KEY = 'ui-theme';
  function setTheme(t) {
    if (t) document.documentElement.dataset.uiTheme = t; else delete document.documentElement.dataset.uiTheme;
    try { t ? localStorage.setItem(THEME_KEY, t) : localStorage.removeItem(THEME_KEY); } catch (_) { /* storage non disponibile */ }
  }
  try { const saved = localStorage.getItem(THEME_KEY); if (saved) document.documentElement.dataset.uiTheme = saved; } catch (_) { /* storage non disponibile */ }
  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-ui-theme-toggle]')) return;
    const cur = document.documentElement.dataset.uiTheme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    setTheme(cur === 'dark' ? 'light' : 'dark');
  });

  /* ---------------- combobox ----------------
     <select data-ui-combobox [multiple] [data-ui-creatable] [data-ui-placeholder="…"]>
     Il <select> resta nel form (nascosto) e viene tenuto in sincronia. */
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  let uid = 0;
  function initCombobox(root) {
    $$('select[data-ui-combobox]', root).forEach((sel) => {
      if (sel._uiCombo) return; sel._uiCombo = true;
      const multi = sel.multiple, creatable = sel.hasAttribute('data-ui-creatable');
      const id = 'ui-cb-' + (++uid);
      const box = document.createElement('div');
      box.className = 'ui-combobox' + (multi ? ' is-multiple' : '');
      box.innerHTML = `<div class="ui-combobox-control"><input class="ui-combobox-input" role="combobox" aria-expanded="false" aria-autocomplete="list" aria-controls="${id}" autocomplete="off" placeholder="${esc(sel.dataset.uiPlaceholder || 'Cerca…')}"><span class="ui-combobox-caret"></span></div><div class="ui-popup"><ul class="ui-listbox" role="listbox" id="${id}"${multi ? ' aria-multiselectable="true"' : ''}></ul></div>`;
      sel.after(box); sel.hidden = true;
      if (sel.id) { box.querySelector('input').id = sel.id + '-cb'; document.querySelector(`label[for="${sel.id}"]`)?.setAttribute('for', sel.id + '-cb'); }
      const input = box.querySelector('input'), list = box.querySelector('.ui-listbox'), control = box.firstElementChild;
      let active = -1, shown = [];
      const opts = () => [...sel.options].filter((o) => o.value !== '');
      const label = (o) => o.textContent.trim();
      function renderChips() {
        control.querySelectorAll('.ui-chip').forEach((c) => c.remove());
        if (!multi) { const o = sel.selectedOptions[0]; if (document.activeElement !== input) input.value = o && o.value !== '' ? label(o) : ''; return; }
        [...sel.selectedOptions].forEach((o) => {
          const c = document.createElement('span'); c.className = 'ui-chip';
          c.innerHTML = `${esc(label(o))}<button type="button" aria-label="Rimuovi ${esc(label(o))}"><svg viewBox="0 0 10 10" stroke="currentColor" stroke-width="1.5"><path d="M2 2l6 6M8 2 2 8"/></svg></button>`;
          c.querySelector('button').onclick = (e) => { e.stopPropagation(); o.selected = false; changed(); };
          control.insertBefore(c, input);
        });
      }
      function render() {
        const q = norm(input.value.trim());
        const all = opts();
        shown = all.filter((o) => !q || norm(label(o)).includes(q) || (multi === false && o.selected && input.value === label(o)));
        if (!multi && sel.selectedOptions[0] && input.value === label(sel.selectedOptions[0])) shown = all;
        const html = shown.map((o, i) => {
          const l = esc(label(o)), m = o.dataset.meta ? `<span class="ui-option-meta">${esc(o.dataset.meta)}</span>` : '';
          const hl = q ? l.replace(new RegExp('(' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'i'), '<mark>$1</mark>') : l;
          return `<li class="ui-option" role="option" id="${id}-${i}" aria-selected="${o.selected}"${o.disabled ? ' aria-disabled="true"' : ''}><span>${hl}</span>${m}</li>`;
        });
        const exact = all.some((o) => norm(label(o)) === q);
        if (creatable && q && !exact) html.push(`<li class="ui-option is-create" role="option" id="${id}-new">Aggiungi «${esc(input.value.trim())}»</li>`);
        list.innerHTML = html.join('') || '<li class="ui-listbox-empty">Nessun risultato</li>';
        setActive(Math.min(Math.max(active, 0), list.querySelectorAll('.ui-option').length - 1));
      }
      function setActive(i) {
        const items = list.querySelectorAll('.ui-option');
        items.forEach((li, k) => li.classList.toggle('is-active', k === i));
        active = i;
        if (items[i]) { input.setAttribute('aria-activedescendant', items[i].id); items[i].scrollIntoView({ block: 'nearest' }); } else input.removeAttribute('aria-activedescendant');
      }
      function open() { if (box.classList.contains('is-open')) return; box.classList.add('is-open'); input.setAttribute('aria-expanded', 'true'); active = 0; render(); }
      function close() { box.classList.remove('is-open'); input.setAttribute('aria-expanded', 'false'); if (multi) input.value = ''; renderChips(); }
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
      list.addEventListener('mousemove', (e) => { const li = e.target.closest('.ui-option'); if (li) setActive([...list.querySelectorAll('.ui-option')].indexOf(li)); });
      input.addEventListener('keydown', (e) => {
        const n = list.querySelectorAll('.ui-option').length;
        if (e.key === 'ArrowDown') { e.preventDefault(); open(); setActive((active + 1) % Math.max(n, 1)); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); open(); setActive((active - 1 + n) % Math.max(n, 1)); }
        else if (e.key === 'Enter' && box.classList.contains('is-open')) { e.preventDefault(); pick(active); }
        else if (e.key === 'Escape') { e.stopPropagation(); close(); }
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
  const pad2 = (n) => String(n).padStart(2, '0');
  const toISO = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const fromISO = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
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
    const same = (a, b) => a && b && a.toDateString() === b.toDateString();
    function render(keepFocus) {
      const y = view.getFullYear(), m = view.getMonth();
      const first = new Date(y, m, 1), start = new Date(y, m, 1 - ((first.getDay() + 6) % 7));
      const sel = get(), today = new Date();
      let cells = DOW.map((d) => `<span class="ui-calendar-dow" aria-hidden="true">${d}</span>`).join('');
      for (let i = 0; i < 42; i++) {
        const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
        const iso = toISO(d), off = (min && iso < min) || (max && iso > max);
        const cls = ['ui-day', d.getMonth() !== m && 'is-outside', same(d, today) && 'is-today', (d.getDay() % 6 === 0) && 'is-weekend'].filter(Boolean).join(' ');
        cells += `<button type="button" class="${cls}" data-iso="${iso}" aria-label="${d.getDate()} ${MESI[d.getMonth()]} ${d.getFullYear()}" aria-selected="${!!same(d, sel)}" tabindex="${same(d, focus) ? 0 : -1}"${off ? ' disabled' : ''}>${d.getDate()}</button>`;
      }
      el.innerHTML = `<div class="ui-calendar-head"><button type="button" class="ui-calendar-nav" data-nav="-1" aria-label="Mese precedente">${ICON_L}</button><span class="ui-calendar-title" aria-live="polite">${MESI[m]} ${y}</span><button type="button" class="ui-calendar-nav" data-nav="1" aria-label="Mese successivo">${ICON_R}</button></div><div class="ui-calendar-grid" role="grid">${cells}</div><div class="ui-calendar-foot"><button type="button" data-act="today">Oggi</button><button type="button" data-act="clear">Cancella</button></div>`;
      if (keepFocus) el.querySelector('.ui-day[tabindex="0"]')?.focus();
    }
    el.addEventListener('click', (e) => {
      const nav = e.target.closest('[data-nav]'), day = e.target.closest('.ui-day'), act = e.target.closest('[data-act]');
      if (nav) { view = new Date(view.getFullYear(), view.getMonth() + +nav.dataset.nav, 1); focus = new Date(view); render(); }
      if (day) { set(fromISO(day.dataset.iso)); onClose(true); }
      if (act?.dataset.act === 'today') { set(new Date()); onClose(true); }
      if (act?.dataset.act === 'clear') { set(null); onClose(true); }
    });
    el.addEventListener('keydown', (e) => {
      if (!e.target.classList.contains('ui-day')) { if (e.key === 'Escape') onClose(true); return; }
      const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
      if (step) { e.preventDefault(); focus = new Date(focus.getFullYear(), focus.getMonth(), focus.getDate() + step); }
      else if (e.key === 'PageUp' || e.key === 'PageDown') { e.preventDefault(); focus = new Date(focus.getFullYear(), focus.getMonth() + (e.key === 'PageUp' ? -1 : 1), focus.getDate()); }
      else if (e.key === 'Escape') { onClose(true); return; }
      else return;
      view = new Date(focus.getFullYear(), focus.getMonth(), 1); render(true);
    });
    return { render(d, keepFocus) { view = new Date((d || get() || new Date()).getFullYear(), (d || get() || new Date()).getMonth(), 1); focus = d || get() || new Date(); render(keepFocus); } };
  }
  function initDatepicker(root) {
    $$('input[data-ui-datepicker]', root).forEach((src) => {
      if (src._uiDate) return; src._uiDate = true;
      const box = document.createElement('div'); box.className = 'ui-datepicker';
      box.innerHTML = `<span class="ui-input-group"><input class="ui-input" inputmode="numeric" placeholder="gg/mm/aaaa" autocomplete="off"><button type="button" class="ui-datepicker-toggle" aria-label="Apri calendario" aria-haspopup="dialog" aria-expanded="false">${ICON_CAL}</button></span><div class="ui-popup ui-calendar" role="dialog" aria-label="Scegli una data"></div>`;
      src.after(box); src.type = 'hidden';
      const vis = box.querySelector('.ui-input'), btn = box.querySelector('.ui-datepicker-toggle'), pop = box.querySelector('.ui-calendar');
      if (src.id) { vis.id = src.id + '-dp'; document.querySelector(`label[for="${src.id}"]`)?.setAttribute('for', vis.id); }
      if (src.required) vis.required = true;
      const get = () => fromISO(src.value);
      const set = (d) => { src.value = d ? toISO(d) : ''; vis.value = toIT(d); src.dispatchEvent(new Event('change', { bubbles: true })); };
      const close = (refocus) => { box.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); if (refocus) vis.focus(); };
      const cal = calendar(pop, { get, set, min: src.min, max: src.max, onClose: close });
      const open = (focusDay) => { box.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); cal.render(get(), focusDay); };
      vis.value = toIT(get());
      btn.addEventListener('click', () => (box.classList.contains('is-open') ? close() : open(true)));
      vis.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown' || (e.altKey && e.key === 'ArrowDown')) { e.preventDefault(); open(true); } if (e.key === 'Escape') close(); if (e.key === 'Enter') { const d = fromIT(vis.value); if (d) { e.preventDefault(); set(d); close(); } } });
      vis.addEventListener('change', () => { const d = fromIT(vis.value); if (d || !vis.value) set(d); else vis.value = toIT(get()); });
      document.addEventListener('pointerdown', (e) => { if (!box.contains(e.target)) close(); });
    });
  }

  function init(root = document) { initTabs(root); initDrop(root); initCombobox(root); initDatepicker(root); initObserve(root); initWordfill(root); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => init()); else init();

  global.FrameworkUI = Object.assign(global.FrameworkUI || {}, { init, toast, open: openOverlay, close: closeOverlay, count, setTheme });
})(typeof window !== 'undefined' ? window : globalThis);
