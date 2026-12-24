// Mockup «Stampo»: dati inventati, navigazione finta, motore dei tre tempi.
const $ = (s, r = document) => r.querySelector(s); const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app'); const root = document.documentElement; const qs = new URLSearchParams(location.search);

/* ---------- icone (Heroicons, le stesso del gestionale) ---------- */
const ICONE = {
  dashboard: 'M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25a2.25 2.25 0 0 1-2.25-2.25v-2.25Z',
  clienti: 'M15 9h3.75M15 12h3.75M15 15h3.75M4.5 19.5h15a2.25 2.25 0 0 0 2.25-2.25V6.75A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25v10.5A2.25 2.25 0 0 0 4.5 19.5Zm6-10.125a1.875 1.875 0 1 1-3.75 0 1.875 1.875 0 0 1 3.75 0Zm1.294 6.336a6.721 6.721 0 0 1-3.17.789 6.721 6.721 0 0 1-3.168-.789 3.376 3.376 0 0 1 6.338 0Z',
  contenitori: 'M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0 1 11.186 0Z',
  ore: 'M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  preventivi: 'M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10',
  fatture: 'M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5',
  spese: 'M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75Zm0 5.25h.007v.008H3.75V12Zm0 5.25h.007v.008H3.75v-.008Z',
  scadenze: 'M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5',
  servizi: 'M8.242 5.992h12m-12 6.003H20.24m-12 5.999h12M4.117 7.495v-3.75H2.99m1.125 3.75H2.99m1.125 0H5.24m-1.92 2.577a1.125 1.125 0 1 1 1.591 1.59l-1.83 1.83h2.16M2.99 15.745h1.125a1.125 1.125 0 0 1 0 2.25H3.74m0-.002h.375a1.125 1.125 0 0 1 0 2.25H2.99',
  search: 'm21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z',
  bell: 'M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0',
  funnel: 'M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z',
  refresh: 'M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99',
  menu: 'M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5', left: 'M15.75 19.5 8.25 12l7.5-7.5', right: 'M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3', plus: 'M12 4.5v15m7.5-7.5h-15',
  warning: 'M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z',
  trash: 'm14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0',
};
$('#icone').innerHTML = Object.entries(ICONE).map(([k, d]) => `<symbol id="i-${k}" viewBox="0 0 24 24"><path d="${d}"/></symbol>`).join('');
const ic = (n) => `<svg class="ui-icon" aria-hidden="true"><use href="#i-${n}"/></svg>`;

/* ---------- dati inventati ---------- */
const G = 864e5; const d = (s) => new Date(s + 'T00:00:00'); const OGGI = d('2026-12-24'); const DA = d('2026-10-14'); const A = d('2027-02-08');
const x = (t) => ((t - DA) / (A - DA)) * 100; const eur = (n) => n.toLocaleString('it-IT', { useGrouping: 'always' }) + ' €'; const h = (n) => n.toLocaleString('it-IT') + ' h';
const gm = (t) => t.toLocaleDateString('it-IT', { day: 'numeric', month: 'short' });
const P = [
  ['Osteria del Ponte', 'Sito con prenotazioni', 'PRJ-2026-OSTERIA-01', '2026-11-02', '2026-12-11', 26, 23.5, 1800, -467],
  ['Farmacia Centrale', 'Landing servizi', 'PRJ-2026-FARMACIA-01', '2026-12-10', '2026-12-15', 12, 1.5, 950, 140],
  ['Cantina Valbruna', 'E-commerce vini', 'PRJ-2026-CANTINA-01', '2026-10-16', '2026-12-18', 40, 29, 3250, 25],
  ['Agriturismo Le Querce', 'Nuovo sito', 'PRJ-2026-AGRI-02', '2026-11-16', '2026-12-28', 32, 19, 2400, 361],
  ['Agriturismo Le Querce', 'Galleria camere', 'PRJ-2026-AGRI-03', '2026-12-04', '2026-12-30', 8, 2.5, 600, 175],
  ['Studio Legale Ferri', 'Area riservata clienti', 'PRJ-2026-STUDIOLEX-01', '2026-11-24', '2027-01-08', 60, 17, 4500, 2250],
  ['Palestra Kinetic', 'Prenotazione corsi', 'PRJ-2026-PALESTRA-02', '2026-12-14', '2027-01-16', 16, 4, 1250, 150],
  ['Ferramenta Bassi', 'Catalogo prodotti', 'PRJ-2026-FERRAMENTA-01', '2026-12-02', '2027-01-28', 24, 7, 1900, 225],
].map(([cli, desc, cod, i, f, v, u, imp, mar], n) => { f = d(f); const gg = Math.round((f - OGGI) / G); const pct = u / v;
  return { n: n + 1, cli, desc, cod, i: d(i), f, v, u, imp, mar, gg, pct, tono: pct > .75 ? 'danger' : pct > .5 ? 'warn' : 'ok', stato: gg < 0 ? 'danger' : gg <= 7 ? 'warn' : 'ok' }; });

const assi = ['2026-10-16', '2026-11-01', '2026-11-16', '2026-12-01', '2026-12-13', '2027-01-08', '2027-01-24'].map(d);
$('#timeline').innerHTML = `<div class="t-axis"><div></div><div>${assi.map((t) => `<span style="left:${x(t)}%">${gm(t)}</span>`).join('')}<span class="is-today" style="left:${x(OGGI)}%">oggi</span></div></div>`
  + P.map((p) => `<div class="t-row"><div><b>${p.cli}</b><small class="${p.mar < 0 ? 'is-danger-text' : 'ui-note'}">${p.mar < 0 ? 'In perdita di ' + eur(-p.mar) : 'Margine ' + eur(p.mar)}</small></div><div class="t-lane" style="--today:${x(OGGI)}%"><i class="t-bar is-${p.tono}" style="left:${x(p.i)}%;width:${x(p.f) - x(p.i)}%;--v:${p.pct}"></i><span class="t-end ${p.gg < 0 ? 'is-late' : ''}" style="left:${x(p.f)}%"><span>${gm(p.f)}</span></span></div></div>`).join('');
const quando = (g) => g < 0 ? `Scaduto da ${-g} gg` : `Tra ${g} giorni`;
const righe = (f) => { $('#progetti').innerHTML = P.filter((p) => !f || p.stato === f).map((p) => `<tr><td class="c-top" data-l="Priorità"><span class="ui-prio">P${p.n}</span></td><td class="is-wide"><b>${p.cli}</b> <span class="ui-note">${p.desc}</span><div class="ui-code" style="margin-top:6px">${p.cod}</div></td><td class="c-ore is-wide"><div><span>${h(p.u)} di ${h(p.v)}</span><b>${Math.round(p.pct * 100)}%</b></div><span class="ui-segbar is-${p.tono}" style="--v:${Math.round(p.pct * 20) / 20}"></span></td><td class="is-num" data-l="Importo">${eur(p.imp)}</td><td class="is-num" data-l="Consegna">${gm(p.f)}</td><td data-l="Stato"><span class="ui-state is-${p.stato}">${quando(p.gg)}</span></td></tr>`).join(''); };
righe();
const li = (r) => r.map(([a, b, c, e, s, t]) => `<li><div><b>${a}</b><span class="ui-code">${b}</span></div><span class="ui-num ui-note">${c}</span><span class="ui-num"><b>${e}</b></span><span class="s">${t === 'h' ? `<span class="ui-hazard">${s}</span>` : `<span class="ui-state is-${t}">${s}</span>`}</span></li>`).join('');
$('#fatture').innerHTML = li([['Cantina Valbruna', '2026/041', '24 nov', eur(3200), '30 gg', 'h'], ['Emporio Sette', '2026/044', '8 dic', eur(1700), '16 gg', 'danger'], ['Osteria del Ponte', '2026/046', '16 dic', eur(1200), '8 gg', 'danger']]);
$('#spese').innerHTML = li([['Hosting VPS', 'Canone mensile', '28 dic', eur(38), 'Tra 4 giorni', 'warn'], ['Commercialista', 'Quarto trimestre', '10 gen', eur(420), 'Tra 17 giorni', 'ok'], ['Licenza font', 'Rinnovo annuo', '15 gen', eur(96), 'Tra 22 giorni', 'ok']]);
const C = [['Agriturismo Le Querce', 'AGRI', 'booking@agriturismolequerce.example', 3, 107], ['Cantina Valbruna', 'CANTINA', 'cantina@valbruna.example', 1, 107], ['Cooperativa Il Faro', 'COOP', 'amministrazione@cooperativailfaro.example', 1, 0], ['Emporio Sette', 'EMPORIO', 'ufficio@emporiosette.example', 1, 0], ['Farmacia Centrale', 'FARMACIA', 'info@farmaciacentrale.example', 1, 107], ['Ferramenta Bassi', 'FERRAMENTA', 'ordini@ferramentabassi.example', 1, 0], ['Osteria del Ponte', 'OSTERIA', 'amministrazione@osteriadelponte.example', 1, 107], ['Palestra Kinetic', 'PALESTRA', 'direzione@palestrakinetic.example', 2, 0], ['Studio Legale Ferri', 'STUDIOLEX', 'segreteria@studiolegaleferri.example', 2, 107]];
const cerca = () => { const q = $('#cerca').value.trim().toLowerCase(); const r = C.filter((c) => c.slice(0, 3).join(' ').toLowerCase().includes(q));
  $('#lista').classList.toggle('is-empty', !r.length); $('#conta').textContent = r.length === 1 ? '1 cliente' : `${r.length} clienti`;
  $('#righe-clienti').innerHTML = r.map((c) => `<tr><td class="is-wide"><b>${c[0]}</b></td><td class="c-top" data-l="Codice"><span class="ui-code">${c[1]}</span></td><td class="is-wide c-mail" title="${c[2]}">${c[2]}</td><td class="is-num" data-l="Contenitori">${c[3]}</td><td class="is-num" data-l="Utile annuo">${eur(c[4])}</td><td class="c-acts"><button class="ui-ghost is-icon" aria-label="Modifica ${c[0]}" title="Modifica">${ic('preventivi')}</button><button class="ui-ghost is-icon" aria-label="Elimina ${c[0]}" title="Elimina">${ic('trash')}</button></td></tr>`).join(''); };
cerca(); $('#cerca').oninput = cerca; $('#pulisci').onclick = () => { $('#cerca').value = ''; cerca(); $('#cerca').focus(); };

/* ---------- navigazione finta ---------- */
const VOCI = [['dashboard', 'Dashboard'], ['clienti', 'Clienti'], ['contenitori', 'Contenitori'], ['ore', 'Ore'], ['preventivi', 'Preventivi', 2], ['fatture', 'Fatture', 3, 1], ['spese', 'Spese'], ['scadenze', 'Scadenze'], ['servizi', 'Servizi']];
$('#nav').innerHTML = VOCI.map(([id, t, n, hz]) => `<div class="ui-nav-item" data-id="${id}"><button class="ui-nav-link" data-vai="${id}" title="${t}">${ic(id)}<span>${t}</span>${n ? `<span class="ui-nav-count ${hz ? 'is-hazard' : ''}">${n}</span>` : ''}</button></div>`).join('');
const primario = (t, i) => `<div class="ui-keys"><button class="ui-key is-primary">${i ? ic(i) : ''}<span>${t}</span></button></div>`;
const PAGINE = {
  dashboard: ['Dashboard', '<span class="ui-data ui-hide-s">Aggiornata alle 09:48</span>'],
  clienti: ['Clienti', primario('Nuovo cliente', 'plus')],
  contenitori: ['<small>Contenitori</small>Nuovo', `<div class="ui-keys ui-hide-s"><button class="ui-key" data-vai="clienti"><span>Annulla</span></button></div>${primario('Salva')}`],
};
let pagina = null;
const monta = (id) => {
  pagina = id; const [t, a] = PAGINE[id];
  $$('.ui-plane').forEach((p) => { p.hidden = p.dataset.pagina !== id; });
  $$('.ui-nav-item').forEach((v) => { const on = v.dataset.id === id; v.classList.toggle('is-active', on); $('button', v).toggleAttribute('aria-current', on); });
  $('#titolo').innerHTML = t; $('#azioni').innerHTML = a; linguetta();
};
/* la linguetta è lunga quanto il titolo: lo scalino scorre col nome della pagina */
const linguetta = () => { const w = $('#titolo').getBoundingClientRect().width; const pad = parseFloat(getComputedStyle($('#tongue')).paddingLeft); const min = innerWidth < 600 ? 0 : 190; $('.ui-top-shape > i').style.setProperty('--ui-tongue-w', Math.max(min, Math.round(w + pad + 6)) + 'px'); };

/* ---------- motore: a filo → stampo → vernice → dato ---------- */
const fermo = matchMedia('(prefers-reduced-motion: reduce)'); let k = 1; let io = null; let turno = 0;
const attesa = (ms) => new Promise((r) => setTimeout(r, ms * k));
const blocchi = () => [...$$('[data-form]', $('#top')), ...$$('[data-form]', $('.ui-plane:not([hidden])'))];
/* un solo risveglio alla volta per elemento: chi riparte annulla il precedente */
const inCorso = new WeakMap();
const formato = (el) => { inCorso.get(el)?.abort(); inCorso.delete(el); el.classList.remove('is-forming', 'is-flat', 'is-leaving'); el.style.removeProperty('--ui-i'); };
const forma = (el, i = 0) => {
  io?.unobserve(el); formato(el); const giro = new AbortController(); inCorso.set(el, giro);
  el.style.setProperty('--ui-i', Math.min(i, 6)); el.classList.add('is-forming');
  el.addEventListener('animationend', (e) => { if (e.target === el && e.animationName === 'ui-print') formato(el); }, { signal: giro.signal });
  const t = setTimeout(() => formato(el), 1600 * k); giro.signal.addEventListener('abort', () => clearTimeout(t));
};
const piano = (conAzioni = true) => {
  io?.disconnect(); if (fermo.matches) { blocchi().forEach(formato); return; }
  const tutti = blocchi().filter((b) => conAzioni || b.id !== 'azioni'); const linea = innerWidth >= 768 ? .35 : .2;
  io = new IntersectionObserver((es) => es.filter((e) => e.isIntersecting).forEach((e, i) => forma(e.target, i)), { rootMargin: `0px 0px -${linea * 100}% 0px` });
  let i = 0; tutti.forEach((el) => { el.classList.add('is-flat'); el.classList.remove('is-leaving'); const r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) forma(el, i++); else io.observe(el); });
};
addEventListener('scroll', () => { $('#top').classList.toggle('is-stuck', scrollY > 6); if (innerHeight + scrollY >= root.scrollHeight - 48) $$('.is-flat', $('.ui-plane:not([hidden])')).forEach(forma); }, { passive: true });
/* apertura: si forma anche il telaio. Cambio pagina: solo il piano, la cornice resta accesa */
const cornice = () => [$('.ui-sidebar'), $('#top')];
const apri = () => {
  const mio = ++turno; if (fermo.matches) { return piano(); }
  io?.disconnect(); formato($('#azioni')); // le azioni stanno nella barra: all'apertura si formano con lei
  $$('[data-form]', $('.ui-plane:not([hidden])')).forEach((b) => { formato(b); b.classList.add('is-flat'); });
  cornice().forEach((c) => { formato(c); void c.offsetWidth; forma(c); });
  setTimeout(() => mio === turno && piano(false), 90 * k);
};
const vai = async (id) => {
  app.classList.remove('is-open'); if (!PAGINE[id]) return; const mio = ++turno; cornice().forEach(formato);
  if (!fermo.matches) { blocchi().filter((b) => !b.classList.contains('is-flat')).forEach((b) => b.classList.add('is-leaving')); await attesa(290); if (mio !== turno) return; }
  $$('.is-leaving').forEach(formato); if (id !== pagina) monta(id); scrollTo(0, 0); piano();
};
document.addEventListener('click', (e) => { const v = e.target.closest('[data-vai]'); if (v) { e.preventDefault(); if (v.dataset.vai !== pagina) vai(v.dataset.vai); } else if (app.classList.contains('is-open') && !e.target.closest('.ui-sidebar, #menu')) app.classList.remove('is-open'); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && app.classList.contains('is-open')) { app.classList.remove('is-open'); $('#menu').focus(); } });
$('#menu').onclick = () => { app.classList.add('is-open'); $('.is-active .ui-nav-link')?.focus({ preventScroll: true }); }; $('#comprimi').onclick = () => { app.classList.toggle('is-collapsed'); const c = app.classList.contains('is-collapsed'); $('#comprimi').ariaLabel = $('#comprimi').title = c ? 'Espandi il menu' : 'Comprimi il menu'; };
$('#aggiorna').onclick = () => vai(pagina); addEventListener('resize', linguetta);
$('#filtri').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; $$('button', $('#filtri')).forEach((o) => o.setAttribute('aria-pressed', o === b)); righe(b.dataset.f); };
document.addEventListener('click', (e) => { if (e.target.closest('.is-primary') && pagina === 'contenitori') stato(true); });

/* ---------- comandi del mockup ---------- */
const stato = (si) => { $('#form').classList.toggle('has-errors', si); $$('.is-bad .ui-input').forEach((i) => i.setAttribute('aria-invalid', si)); $('#cerca').value = si && pagina === 'clienti' ? 'zanzibar' : ''; cerca(); $('#mk-stato').setAttribute('aria-pressed', si); };
const premi = (b, f) => { b.onclick = () => { const si = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', si); f(si); }; };
$('#mk-riforma').onclick = () => vai(pagina); $('#mk-tutto').onclick = () => { scrollTo(0, 0); apri(); };
premi($('#mk-lento'), (si) => { k = si ? 5 : 1; root.style.setProperty('--ui-k', k); }); premi($('#mk-stato'), stato); premi($('#mk-sfoca'), (si) => document.body.classList.toggle('is-blur', si));
$('#mk-tema').onclick = () => { const s = root.dataset.uiTheme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); root.dataset.uiTheme = s === 'dark' ? 'light' : 'dark'; };

premi($('#mk-min'), (si) => { $('#minimale').disabled = !si; linguetta(); });
if (qs.get('tema')) root.dataset.uiTheme = qs.get('tema');
monta(PAGINE[location.hash.slice(1)] ? location.hash.slice(1) : 'dashboard');
document.fonts.ready.then(() => { linguetta(); if (qs.has('fermo')) return; apri(); });
