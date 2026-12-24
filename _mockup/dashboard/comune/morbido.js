// Parti comuni dei mockup 4, 5 e 6: navigazione, solchi, comandi. I dati restano in dati.js.
const $ = (s, r = document) => r.querySelector(s); const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const guida = () => { const g = $('.guida');
  g.innerHTML = `<a class="stampo marchio" href="#">Gestionale</a><button class="tasto alto" id="apri" aria-expanded="false">Menu</button><nav class="voci" aria-label="Sezioni">${VOCI.map(([id, t, n, u]) => `<a href="#" ${id === 'dashboard' ? 'class="giu" aria-current="page"' : ''}>${ic(id)}${t}${n ? `<span class="q ${u ? 'rit' : ''}">${n}</span>` : ''}</a>`).join('')}</nav><span class="nota ver">V.0.1.0</span>`;
  $('#apri').onclick = (e) => e.currentTarget.setAttribute('aria-expanded', g.classList.toggle('aperta')); };
const giorni = (n) => `${n} ${n === 1 ? 'giorno' : 'giorni'}`;
const quando = (g) => (g < 0 ? `${giorni(-g)} fa` : g === 0 ? 'oggi' : `tra ${giorni(g)}`);
const solco = (p) => `<span class="solco giu ${p.gg < 0 ? 'tardi' : ''}"><i class="pieno" style="--v:${Math.min(1, p.quota)}"></i></span>`;
const resto = (p) => (p.vendute > p.usate ? `restano ${ore(p.vendute - p.usate)}` : p.vendute === p.usate ? 'ore finite' : `${ore(p.usate - p.vendute)} oltre`);
const titolo = (d) => (!d.progetti.length ? 'Nessun progetto aperto.' : !d.fermi.length ? 'Tutto in ordine, nessuna consegna scaduta.' : `${d.fermi.length} ${d.fermi.length === 1 ? 'consegna scaduta' : 'consegne scadute'}, <span class="rit">${eur(d.tot.fermo)} fermi</span>.`);
const primoProgetto = (d) => [...d.progetti].sort(ORDINI.consegna[1])[0]?.id ?? null;

/* comandi: superficie, rilievo, tema, scena. La scelta resta passando da un mockup all'altro */
const Comandi = (attuale, disegna) => {
  const r = document.documentElement; const qs = new URLSearchParams(location.search); const nudo = qs.has('nudo');
  let s = { sup: 'avorio', ril: 1, tema: 'light', scena: 'oggi' }; if (!nudo) try { s = { ...s, ...JSON.parse(localStorage.getItem('morbido') || '{}') }; } catch { /* memoria non disponibile */ }
  for (const k of ['sup', 'ril', 'tema', 'scena']) if (qs.has(k)) s[k] = qs.get(k);
  const gruppi = { sup: ['Superficie', [['avorio', 'Avorio'], ['nebbia', 'Nebbia'], ['salvia', 'Salvia'], ['sabbia', 'Sabbia']]], tema: ['Tema', [['light', 'Chiaro'], ['dark', 'Scuro']]], scena: ['Giornata', [['oggi', 'Ritardi'], ['ordine', 'In ordine'], ['vuoto', 'Vuota']]] };
  const applica = () => { r.dataset.sup = s.sup; r.dataset.uiTheme = s.tema; r.style.setProperty('--ril', s.ril); $$('.mk-p [data-k]').forEach((b) => b.setAttribute('aria-pressed', s[b.dataset.k] === b.dataset.v)); try { if (!nudo) localStorage.setItem('morbido', JSON.stringify(s)); } catch { /* idem */ } };
  const gruppo = (k) => `<div role="group" aria-label="${gruppi[k][0]}"><p>${gruppi[k][0]}</p><span>${gruppi[k][1].map(([v, t]) => `<button data-k="${k}" data-v="${v}">${t}</button>`).join('')}</span></div>`;
  if (!nudo) { const m = document.createElement('div'); m.className = 'mk'; m.setAttribute('role', 'group'); m.setAttribute('aria-label', 'Comandi del mockup');
    m.innerHTML = `<a href="index.html">Tutte</a>${[['4_quieta', '4 Quieta'], ['5_quadrante', '5 Quadrante'], ['6_fila', '6 Fila']].map(([f, t]) => `<a href="${f}.html" ${f === attuale ? 'aria-current="page"' : ''}>${t}</a>`).join('')}<button aria-expanded="false">Regola</button><div class="mk-p" hidden>${gruppo('sup')}<label><p>Rilievo</p><input type="range" min="0" max="1.6" step=".1" value="${s.ril}"></label>${gruppo('tema')}${gruppo('scena')}</div>`;
    document.body.append(m); const p = $('.mk-p', m); const b = $('[aria-expanded]', m); const mostra = (v) => { p.hidden = !v; b.setAttribute('aria-expanded', v); };
    b.onclick = () => mostra(p.hidden); m.onkeydown = (e) => { if (e.key === 'Escape') { mostra(false); b.focus(); } };
    $('input', p).oninput = (e) => { s.ril = e.target.value; applica(); };
    p.onclick = (e) => { const t = e.target.closest('[data-k]'); if (!t) return; s[t.dataset.k] = t.dataset.v; applica(); if (t.dataset.k === 'scena') disegna(leggi(s.scena)); }; }
  document.addEventListener('click', (e) => { if (e.target.closest('a[href="#"]')) e.preventDefault(); });
  guida(); applica(); disegna(leggi(s.scena));
};
