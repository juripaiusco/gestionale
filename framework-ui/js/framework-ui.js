/* ==========================================================================
   framework-ui.js — comportamenti dei componenti, senza dipendenze.
   Tutto si attiva con attributi data-ui-*; chiamare FrameworkUI.init(root)
   dopo aver inserito HTML dinamico (in Vue: onMounted).

   data-ui-toggle="dropdown"                 apre/chiude il .ui-dropdown padre
   data-ui-toggle="modal"     data-ui-target="#id"   apre un .ui-modal (<dialog> o div)
   data-ui-toggle="offcanvas" data-ui-target="#id"   apre un .ui-offcanvas
   data-ui-dismiss="modal|offcanvas|alert|toast"     chiude il contenitore
   data-ui-tabs (su .ui-tabs / .ui-segmented)       tab con [data-ui-target]
   data-ui-accordion          (sul contenitore)     voci .ui-accordion-item
   data-ui-count="1380" data-ui-dec="1"             conta all'ingresso in vista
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

  /* ---------------- accordion ---------------- */
  document.addEventListener('click', (e) => {
    const h = e.target.closest('.ui-accordion-head');
    if (!h) return;
    const item = h.closest('.ui-accordion-item'), acc = h.closest('[data-ui-accordion]');
    const open = !item.classList.contains('is-open');
    if (acc && acc.dataset.uiAccordion !== 'multi') $$('.ui-accordion-item.is-open', acc).forEach((i) => { i.classList.remove('is-open'); i.querySelector('.ui-accordion-head')?.setAttribute('aria-expanded', 'false'); });
    item.classList.toggle('is-open', open); h.setAttribute('aria-expanded', String(open));
  });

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

  function init(root = document) { initTabs(root); initDrop(root); initObserve(root); initWordfill(root); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => init()); else init();

  global.FrameworkUI = Object.assign(global.FrameworkUI || {}, { init, toast, open: openOverlay, close: closeOverlay, count, setTheme });
})(typeof window !== 'undefined' ? window : globalThis);
