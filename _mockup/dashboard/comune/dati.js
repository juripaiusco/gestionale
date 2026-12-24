// Dati inventati, uguali per i tre mockup. Le scene servono a giudicare la dashboard anche nei giorni buoni.
const GIORNO = 864e5;
const giorno = (s) => new Date(s + 'T00:00:00');
const OGGI = giorno('2026-12-24');
const eur = (n) => n.toLocaleString('it-IT', { useGrouping: 'always' }) + '\u00a0€';
const num = (n) => n.toLocaleString('it-IT', { useGrouping: 'always' });
const ore = (n) => n.toLocaleString('it-IT') + '\u00a0h';
const gm = (t) => t.toLocaleDateString('it-IT', { day: 'numeric', month: 'short' });
const somma = (l, f) => l.reduce((s, r) => s + f(r), 0);

const PROGETTI = [
  ['Osteria del Ponte', 'Sito con prenotazioni', 'PRJ-2026-OSTERIA-01', '2026-11-02', '2026-12-11', 26, 23.5, 1800, -467],
  ['Farmacia Centrale', 'Landing servizi', 'PRJ-2026-FARMACIA-01', '2026-12-04', '2026-12-15', 12, 1.5, 950, 140],
  ['Cantina Valbruna', 'E-commerce vini', 'PRJ-2026-CANTINA-01', '2026-10-16', '2026-12-18', 40, 29, 3250, 25],
  ['Agriturismo Le Querce', 'Nuovo sito', 'PRJ-2026-AGRI-02', '2026-11-16', '2026-12-28', 32, 19, 2400, 361],
  ['Agriturismo Le Querce', 'Galleria camere', 'PRJ-2026-AGRI-03', '2026-12-04', '2026-12-30', 8, 2.5, 600, 175],
  ['Studio Legale Ferri', 'Area riservata clienti', 'PRJ-2026-STUDIOLEX-01', '2026-11-24', '2027-01-08', 60, 17, 4500, 2250],
  ['Palestra Kinetic', 'Prenotazione corsi', 'PRJ-2026-PALESTRA-02', '2026-12-14', '2027-01-16', 16, 4, 1250, 150],
  ['Ferramenta Bassi', 'Catalogo prodotti', 'PRJ-2026-FERRAMENTA-01', '2026-12-02', '2027-01-28', 24, 7, 1900, 225],
];
const FATTURE = [['Cantina Valbruna', '2026/041', '24 nov', 3200, 30], ['Emporio Sette', '2026/044', '8 dic', 1700, 16], ['Osteria del Ponte', '2026/046', '16 dic', 1200, 8]];
const SPESE = [['Hosting VPS', 'Canone mensile', '28 dic', 38, 4], ['Commercialista', 'Quarto trimestre', '10 gen', 420, 17], ['Licenza font', 'Rinnovo annuo', '15 gen', 96, 22]];

// scena: 'oggi' (tre scaduti), 'ordine' (tutto in linea), 'vuoto' (nessun progetto aperto)
function leggi(scena = 'oggi') {
  const ordine = scena === 'ordine';
  const progetti = (scena === 'vuoto' ? [] : PROGETTI).map(([cliente, desc, codice, i, f, vendute, usate, importo, margine]) => {
    const inizio = new Date(+giorno(i) + (ordine ? 24 * GIORNO : 0));
    const fine = new Date(+giorno(f) + (ordine ? 24 * GIORNO : 0));
    if (ordine) { usate = Math.min(usate, vendute * .45); usate = Math.round(usate * 2) / 2; margine = Math.abs(margine); }
    const gg = Math.round((fine - OGGI) / GIORNO); const quota = usate / vendute;
    return { id: codice, cliente, desc, codice, inizio, fine, vendute, usate, importo, margine, gg, quota,
      consumo: quota > .75 ? 'danger' : quota > .5 ? 'warn' : 'ok', stato: gg < 0 ? 'danger' : gg <= 7 ? 'warn' : 'ok',
      quando: gg < 0 ? `Scaduto da ${-gg} ${gg === -1 ? 'giorno' : 'giorni'}` : gg === 0 ? 'Oggi' : `Tra ${gg} ${gg === 1 ? 'giorno' : 'giorni'}` };
  });
  const fermi = progetti.filter((p) => p.gg < 0); const fineMese = progetti.filter((p) => p.fine <= giorno('2026-12-31'));
  return { progetti, fermi, fatture: ordine ? [] : FATTURE, spese: SPESE,
    tot: { sbloccare: somma(progetti, (p) => p.importo), dicembre: somma(fineMese, (p) => p.importo), nDicembre: fineMese.length, fermo: somma(fermi, (p) => p.importo), dopo: somma(progetti, (p) => p.importo) - somma(fineMese, (p) => p.importo),
      vendute: somma(progetti, (p) => p.vendute), usate: somma(progetti, (p) => p.usate), incassare: ordine ? 0 : somma(FATTURE, (f) => f[3]), spese: somma(SPESE, (s) => s[3]) } };
}
/* asse del tempo comune: posizione in % e tacche; spazio = distanza minima in % tra due etichette */
function asse(progetti, spazio = 5) {
  const da = new Date(Math.min(...progetti.map((p) => +p.inizio), +OGGI) - 3 * GIORNO); const a = new Date(Math.max(...progetti.map((p) => +p.fine), +OGGI) + 4 * GIORNO);
  const x = (t) => ((t - da) / (a - da)) * 100; const tacche = [];
  for (let t = new Date(da.getFullYear(), da.getMonth(), 1); t < a; t = new Date(t.getFullYear(), t.getMonth() + (t.getDate() === 15 ? 1 : 0), t.getDate() === 15 ? 1 : 15)) if (t > da && Math.abs(x(t) - x(OGGI)) > spazio && !(tacche.length && x(t) - x(tacche.at(-1)) < spazio)) tacche.push(t);
  return { x, tacche };
}
const VOCI = [['dashboard', 'Dashboard'], ['clienti', 'Clienti'], ['contenitori', 'Contenitori'], ['ore', 'Ore'], ['preventivi', 'Preventivi', 2], ['fatture', 'Fatture', 3, 1], ['spese', 'Spese'], ['scadenze', 'Scadenze'], ['servizi', 'Servizi']];
/* Heroicons, le stesse del gestionale */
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
const ic = (n) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONE[n]}"/></svg>`;

/* ---------- stato comune: filtro, ordine, ricerca, progetto scelto ---------- */
const Vista = { d: null, filtro: '', ordine: 'consegna', cerca: '', scelto: null };
const FILTRI = [['', 'Tutti'], ['danger', 'Scaduti'], ['warn', 'In scadenza'], ['ok', 'In linea']];
const ORDINI = { consegna: ['Consegna', (a, b) => a.fine - b.fine], ore: ['Ore usate', (a, b) => b.quota - a.quota], importo: ['Importo', (a, b) => b.importo - a.importo] };
const visibili = () => Vista.d.progetti.filter((p) => (!Vista.filtro || p.stato === Vista.filtro) && `${p.cliente} ${p.desc} ${p.codice}`.toLowerCase().includes(Vista.cerca.trim().toLowerCase())).sort(ORDINI[Vista.ordine][1]);
/* esito di filtri e ricerca, per chi usa un lettore di schermo */
const annuncia = () => { let e = $('#esito'); if (!e) { e = Object.assign(document.createElement('div'), { id: 'esito', className: 'sr' }); e.setAttribute('role', 'status'); document.body.append(e); } const n = visibili().length; e.textContent = n ? `${n} ${n === 1 ? 'progetto' : 'progetti'}` : 'Nessun progetto'; };
const quanti = (f) => Vista.d.progetti.filter((p) => !f || p.stato === f).length;
const scelto = () => Vista.d.progetti.find((p) => p.id === Vista.scelto);
const registra = (p) => { p.usate += .5; p.quota = p.usate / p.vendute; p.consumo = p.quota > .75 ? 'danger' : p.quota > .5 ? 'warn' : 'ok'; };
const tagliaFiltri = (cls = '') => FILTRI.map(([f, t]) => `<button class="tasto ${cls}" data-filtro="${f}" aria-pressed="${f === Vista.filtro}">${t}<span class="n">${quanti(f)}</span></button>`).join('');
const usura = (p) => (p.gg < -7 ? 4 : p.gg < 0 ? 3 : p.gg <= 7 ? 2 : 1); // livello dell'usura: segue la scadenza

/* da incassare e spese in arrivo: uguali nei tre mockup */
const elenchi = (d) => `<div class="sotto"><section data-forma><header><h2 class="tit">Da incassare</h2><b class="n">${eur(d.tot.incassare)}</b></header>${d.fatture.length ? `<ul class="elenco">${d.fatture.map(([c, n, , i, g]) => `<li><span><b>${c}</b> <span class="cod">${n}</span></span><span class="n rit rosso-t">${g} giorni</span><span class="imp n">${eur(i)}</span><button class="ghost" data-sollecita aria-label="Sollecita ${c}">Sollecita</button></li>`).join('')}</ul>` : '<p class="nota">Nessuna fattura scaduta.</p>'}</section>
  <section data-forma><header><h2 class="tit">In arrivo</h2><b class="n">${eur(d.tot.spese)}</b></header><ul class="elenco spese">${d.spese.map(([c, n, , i, g]) => `<li><span><b>${c}</b> <span class="nota">${n}</span></span><span class="n nota">tra ${g} giorni</span><span class="imp n">${eur(i)}</span></li>`).join('')}</ul></section></div>`;
