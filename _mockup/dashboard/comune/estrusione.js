// Motore dei tre mockup: taglio → estrusione → viti → testo decodificato. Nessuna dissolvenza.
const $ = (s, r = document) => r.querySelector(s); const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const Estr = (() => {
  const radice = document.documentElement; const fermo = matchMedia('(prefers-reduced-motion: reduce)');
  let lento = 1; let io = null; let turno = 0;

  /* ---------- decodifica (stessa logica di UiScramble, senza cambiare il testo vero nel documento) ---------- */
  const SEGNI = '0123456789ABCDEFHKLMNPRSTXZ#/+-'; const vivi = new Map(); let raf = 0; let ultimo = 0;
  const caso = (c) => (/\s/.test(c) ? c : SEGNI[(Math.random() * SEGNI.length) | 0]);
  const passo = (ora) => {
    raf = 0; if (ora - ultimo > 30) { ultimo = ora;
      for (const [s, v] of vivi) {
        const p = Math.min(1, (ora - v.t0) / v.dur); if (p < 0) continue; const n = v.testo.length;
        if (p >= 1) { vivi.delete(s); if (s.dataset.ph) { s.placeholder = v.via ? '' : s.dataset.ph; continue; } s.classList.remove('on'); s.classList.toggle('off', v.via); s.removeAttribute('data-s'); continue; }
        const len = v.via ? Math.floor((1 - p * p) * n) : Math.ceil((1 - (1 - p) ** 3) * n); const fissi = Math.max(0, len - 3); let out = '';
        for (let i = 0; i < len; i++) out += i < fissi ? v.testo[i] : caso(v.testo[i]);
        if (s.dataset.ph) { s.placeholder = out; continue; } s.dataset.s = out; s.classList.add('on'); s.classList.remove('off');
      } }
    if (vivi.size) raf = requestAnimationFrame(passo);
  };
  const avvolgi = (el) => {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, (n) => (!n.data.trim() || n.parentElement.closest('svg, .dec, [data-fisso]') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT)); const nodi = []; while (w.nextNode()) nodi.push(w.currentNode);
    nodi.forEach((n) => { const [, a, t, z] = n.data.match(/^(\s*)([\s\S]*?)(\s*)$/); const s = document.createElement('span'); s.className = 'dec'; s.textContent = t.replace(/\s+/g, ' '); n.replaceWith(a ? ' ' : '', s, z ? ' ' : ''); });
    return $$('.dec', el);
  };
  /* anche il suggerimento dei campi è testo che compare */
  const campi = (el) => $$('input[placeholder]', el).map((e) => { e.dataset.ph ??= e.placeholder; return e; });
  const testo = (el, { ritardo = 0, dur = 380, via = false } = {}) => {
    const s = avvolgi(el); const c = campi(el); if (fermo.matches) { s.forEach((e) => e.classList.remove('on', 'off')); return; }
    const t = performance.now() + ritardo * lento; s.forEach((e, i) => { if (!via) e.classList.add('off'); vivi.set(e, { testo: e.textContent, t0: t + Math.min(i * 14, 240) * (via ? 0 : lento), dur: dur * lento, via }); });
    c.forEach((e) => { if (!via) e.placeholder = ''; vivi.set(e, { testo: e.dataset.ph, t0: t, dur: dur * lento, via }); });
    if (!raf) raf = requestAnimationFrame(passo);
  };
  const azzera = (el) => { $$('.dec', el).forEach((e) => { vivi.delete(e); e.classList.remove('on', 'off'); }); campi(el).forEach((e) => { vivi.delete(e); e.placeholder = e.dataset.ph; }); };

  /* ---------- blocchi: un risveglio alla volta, chi riparte annulla il precedente ---------- */
  const giri = new WeakMap(); const nuovo = (el) => { giri.get(el)?.abort(); const a = new AbortController(); giri.set(el, a); return a.signal; };
  const tra = (ms, segnale, f) => { const t = setTimeout(f, ms * lento); segnale.addEventListener('abort', () => clearTimeout(t)); };
  const formato = (el) => { nuovo(el); el.classList.remove('a-filo', 'si-forma', 'esce'); el.style.removeProperty('--i'); azzera(el); };
  const spegni = (el) => { nuovo(el); azzera(el); el.classList.remove('si-forma', 'esce'); el.classList.add('a-filo'); avvolgi(el).forEach((s) => s.classList.add('off')); campi(el).forEach((e) => { e.placeholder = ''; }); };
  const forma = (el, i = 0) => {
    io?.unobserve(el); const g = nuovo(el); i = Math.min(i, 8); el.style.setProperty('--i', i); el.classList.remove('esce', 'si-forma'); void el.offsetWidth; el.classList.add('si-forma'); el.classList.remove('a-filo');
    testo(el, { ritardo: 260 + i * 65 }); tra(1300 + i * 65, g, () => { el.classList.remove('si-forma'); el.style.removeProperty('--i'); });
  };
  const esci = (el) => { const g = nuovo(el); el.classList.remove('si-forma'); if (el.classList.contains('a-filo')) return; el.classList.add('esce'); testo(el, { dur: 130, via: true }); tra(320, g, () => spegni(el)); };

  const dentro = (r) => $$('[data-forma]', r).filter((e) => e.checkVisibility());
  const piano = (primo = 0) => {
    io?.disconnect(); const tutti = dentro($('[data-piano]')); if (fermo.matches) { tutti.forEach(formato); return; }
    io = new IntersectionObserver((es) => es.filter((e) => e.isIntersecting).forEach((e, i) => forma(e.target, i)), { rootMargin: `0px 0px -${innerWidth >= 768 ? 30 : 18}% 0px` });
    let i = primo; tutti.forEach((el) => { spegni(el); const r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) forma(el, i++); else io.observe(el); });
  };
  addEventListener('scroll', () => { if (innerHeight + scrollY >= radice.scrollHeight - 48) $$('[data-piano] .a-filo[data-forma]').forEach((e, i) => forma(e, i)); }, { passive: true });
  /* apertura: cornice e piano. Cambio vista: solo il piano, la cornice resta accesa */
  const apri = () => { turno++; const c = $$('[data-cornice]'); if (!fermo.matches) c.forEach((e, i) => { spegni(e); forma(e, i); }); piano(2); };
  const vista = (f) => { const mio = ++turno; if (fermo.matches) { f(); piano(); return; } dentro($('[data-piano]')).forEach(esci); setTimeout(() => { if (mio !== turno) return; f(); scrollTo(0, 0); piano(); }, 330 * lento); };
  /* cambia il contenuto di un pezzo già formato: il testo si ritira, poi si decodifica quello nuovo */
  const cambia = (el, f) => { const g = nuovo(el); el.classList.remove('a-filo', 'si-forma', 'esce'); if (fermo.matches) { f(); return; } testo(el, { dur: 110, via: true }); tra(130, g, () => { f(); testo(el, { dur: 300 }); }); };
  return { apri, piano, vista, cambia, testo, fermo, velocita: (n) => { lento = n; radice.style.setProperty('--lento', n); } };
})();

/* ---------- comandi del mockup ---------- */
const Comandi = (attuale, ridisegna) => {
  const qs = new URLSearchParams(location.search); const radice = document.documentElement; if (qs.get('tema')) radice.dataset.uiTheme = qs.get('tema');
  const pagine = [['1_console', '1 Console'], ['2_minimale', '2 Minimale'], ['3_cartucce', '3 Cartucce']]; const scene = [['oggi', 'Oggi'], ['ordine', 'Tutto in ordine'], ['vuoto', 'Vuota']];
  const m = document.createElement('div'); m.className = 'mk'; m.setAttribute('role', 'group'); m.setAttribute('aria-label', 'Comandi del mockup');
  m.innerHTML = pagine.map(([f, t]) => `<a href="${f}.html" ${f === attuale ? 'aria-current="page"' : ''}>${t}</a>`).join('') + '<button data-c="apri">Rifai apertura</button><button data-c="lento" aria-pressed="false">Lento ×5</button><button data-c="tema">Chiaro / scuro</button><button data-c="scena">Scena: Oggi</button><button data-c="orig" aria-pressed="false">T e 8 originali</button><button data-c="sfoca" aria-pressed="false">Sfoca</button>';
  document.body.append(m); let s = Math.max(0, scene.findIndex(([id]) => id === qs.get('scena')));
  const disegna = () => { $('[data-c="scena"]', m).textContent = 'Scena: ' + scene[s][1]; ridisegna(leggi(scene[s][0])); };
  m.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; const su = b.getAttribute('aria-pressed') !== 'true'; if (b.hasAttribute('aria-pressed')) b.setAttribute('aria-pressed', su);
    ({ apri: () => { scrollTo(0, 0); Estr.apri(); }, lento: () => Estr.velocita(su ? 5 : 1), tema: () => { const t = radice.dataset.uiTheme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); radice.dataset.uiTheme = t === 'dark' ? 'light' : 'dark'; },
      scena: () => { s = (s + 1) % scene.length; Estr.vista(disegna); }, orig: () => radice.toggleAttribute('data-originale', su), sfoca: () => radice.classList.toggle('sfocata', su) })[b.dataset.c](); };
  if (qs.has('nudo')) m.remove();
  disegna(); document.fonts.load('20px Stampo').finally(() => { if (!qs.has('fermo')) Estr.apri(); });
};
