/* Struttura e pagine di prova. Tema, stagione, movimento, menu e avvisi sono di montagna.js. Dati inventati. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], html = document.documentElement;
  const I = {
    dashboard: 'M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z',
    clienti: 'M15 9h3.75M15 12h3.75M15 15h3.75M4.5 19.5h15a2.25 2.25 0 0 0 2.25-2.25V6.75A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25v10.5A2.25 2.25 0 0 0 4.5 19.5Zm6-10.125a1.875 1.875 0 1 1-3.75 0 1.875 1.875 0 0 1 3.75 0Zm1.294 6.336a6.721 6.721 0 0 1-3.17.789 6.721 6.721 0 0 1-3.168-.789 3.376 3.376 0 0 1 6.338 0Z',
    contenitori: 'M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0 1 11.186 0Z',
    ore: 'M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
    preventivi: 'M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10',
    fatture: 'M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5',
    spese: 'M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75ZM3.75 12h.007v.008H3.75V12Zm0 5.25h.007v.008H3.75v-.008Z',
    scadenze: 'M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5',
    servizi: 'M8.242 5.992h12m-12 6.003H20.24m-12 5.999h12M4.117 7.495v-3.75H2.99m1.125 3.75H2.99m1.125 0H5.24m-1.92 2.577a1.125 1.125 0 1 1 1.591 1.59l-1.83 1.83h2.16M2.99 15.745h1.125a1.125 1.125 0 0 1 0 2.25H3.74m0-.002h.375a1.125 1.125 0 0 1 0 2.25H2.99',
    chevron: 'm19.5 8.25-7.5 7.5-7.5-7.5', plus: 'M12 4.5v15m7.5-7.5h-15', menu: 'M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5', search: 'm21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z',
    bell: 'M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0',
    logout: 'M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9',
    refresh: 'M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99',
  };
  const icona = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${I[n]}"/></svg>`;
  $$('[data-i]').forEach((e) => { e.innerHTML = icona(e.dataset.i); });

  /* ---------- dati ---------- */
  const D = window.PA_DATA, GIORNO = 864e5, PAREGGIO = .75, iso = (s) => { if (!s) return null; const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const oggi = iso(D.oggi), P = D.progetti.map((p) => ({ ...p, s: p.stato[1], da: iso(p.inizio), al: iso(p.deadline) }));
  P.push({ codice: 'PKG-2026-OFFICINA-02', cliente: 'Officina Marani', tipo: 'Pacchetto ore', descrizione: 'Assistenza sito e newsletter', ore: 10, usate: 7, residue: 3, importo: 500, s: 'pkg', da: null, al: null, giorni: null });
  const U = [['Telefono e fibra', 45, '2026-11-28'], ['Hosting e domini', 180, '2026-12-10'], ['F24 contributi', 1240, '2026-12-16', 1], ['Commercialista', 610, '2026-12-21'], ['Acconto IVA', 1480, '2026-12-28', 1], ['Licenze software', 290, '2027-01-08'], ['F24 ritenute', 980, '2027-01-18', 1], ['Assicurazione', 420, '2027-01-29']].map(([nome, e, d, tassa]) => ({ nome, e, al: iso(d), tassa: !!tassa }));
  const g = (d) => d.toLocaleDateString('it-IT', { day: 'numeric', month: 'short' }), ore = (n) => (Math.round(n * 100) / 100).toLocaleString('it-IT') + ' h';
  const eur = (n) => (n < 0 ? '−' : '') + Math.round(Math.abs(n)).toLocaleString('it-IT', { useGrouping: 'always' }) + ' €';
  const fra = (d) => Math.round((d - oggi) / GIORNO), quando = (n) => (n < -1 ? `in ritardo di ${-n} giorni` : n === -1 ? 'in ritardo da ieri' : n === 0 ? 'oggi' : n === 1 ? 'domani' : `tra ${n} giorni`);
  const quota = (p) => p.usate / p.ore, tinta = (p) => (quota(p) > PAREGGIO ? 'var(--ui-danger)' : quota(p) > .5 ? 'var(--ui-fg)' : 'var(--ui-roccia-scura)');
  const margine = (p) => (PAREGGIO * p.ore - p.usate) * p.importo / p.ore, testoM = (p) => (margine(p) < 0 ? `In perdita di ${eur(-margine(p))}` : `Margine ${eur(margine(p))}`);
  const rischio = (p) => p.s === 'late' || p.s === 'risk', somma = (l, f) => l.reduce((a, x) => a + f(x), 0), pl = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  const consegne = () => P.filter((p) => p.al).sort((a, b) => a.al - b.al), cime = () => consegne().filter((p) => p.tipo === 'Progetto');

  /* ruggine: nessuna finché il progetto è in linea. Cresce con la data o con il budget, vale il peggiore dei due */
  const usura = (p) => Math.max(p.giorni < -7 ? 4 : p.giorni < 0 ? 3 : p.giorni <= 3 ? 2 : p.giorni <= 7 ? 1 : 0, quota(p) > 1 ? 3 : quota(p) > .9 ? 2 : quota(p) > PAREGGIO ? 1 : 0, p.s === 'risk' ? 1 : 0);

  /* ---------- parti ferme ---------- */
  const VOCI = [['dashboard', 'Dashboard'], 0, ['clienti', 'Clienti'], ['contenitori', 'Contenitori'], ['ore', 'Ore'], ['preventivi', 'Preventivi', 2], 0, ['fatture', 'Fatture', 3, 1], ['spese', 'Spese'], ['scadenze', 'Scadenze'], ['servizi', 'Servizi']];
  $('#voci').innerHTML = VOCI.map((v) => (v ? `<a class="ui-nav-link" href="#${v[0]}" data-v="${v[0]}" aria-label="${v[1]}${v[2] ? `, ${v[2]} da gestire` : ''}">${icona(v[0])}<span class="ui-sidebar-label">${v[1]}</span>${v[2] ? `<span class="ui-badge${v[3] ? ' ui-badge-danger' : ''}">${v[2]}</span>` : ''}</a>` : '<span class="gs-voce-gruppo" aria-hidden="true"></span>')).join('');
  let giroL = 0; const letture = () => {
    const n = P.filter(rischio).length, [e, d] = [['6.100 €', '9 dic'], ['124.850 €', '31 dic'], ['0 €', 'oggi']][giroL], l = [['fatture', 'Fatture scadute', 'Scadute', e, e !== '0 €'], ['dashboard', 'A rischio', 'A rischio', n, n], ['scadenze', 'Scadenza', 'Scadenza', d, 0]], val = (x) => `<span class="ui-screen-val${x[4] ? ' is-alert' : ''}">${x[3]}</span>`;
    $('.gs-letture').innerHTML = `<div class="ui-screen ui-screen-segments" role="group" aria-label="Letture">${l.map((x) => `<a class="ui-screen-seg" href="#${x[0]}"><span class="ui-screen-label">${x[1]}</span>${val(x)}</a>`).join('')}</div>`;
    $('.gs-letture-menu').innerHTML = `<div class="ui-screen ui-screen-panel" role="group" aria-label="Letture"><span class="ui-screen-cells is-centered">${l.map((x) => `<a class="ui-screen-cell" href="#${x[0]}"><span class="ui-screen-label">${x[2]}</span>${val(x)}</a>`).join('')}</span></div>`;
  };
  letture();
  $('#notifiche').innerHTML = [['fatture', 'Fattura 41 scaduta', 'Studio Legale Ferri, 2.400 €'], ['contenitori', 'Consegna in ritardo', 'Osteria del Ponte, 28 nov'], ['scadenze', 'Dominio in scadenza', 'Palestra Kinetic, 9 dic']].map(([h, a, b]) => `<a class="ui-dropdown-item" href="#${h}">${a}<small>${b}</small></a>`).join('');
  $('#comprimi').onclick = (e) => { const c = $('#app').classList.toggle('is-collapsed'); e.currentTarget.setAttribute('aria-expanded', !c); e.currentTarget.setAttribute('aria-label', c ? 'Espandi menu' : 'Comprimi menu'); $$('#voci a').forEach((a) => { a.title = c ? a.textContent.trim().replace(/\d+$/, '') : ''; }); };
  $('#salta').onclick = () => $('#pagina').focus();
  const temi = () => { const t = html.dataset.uiTheme || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light'); $$('[data-tema]').forEach((b) => { b.classList.toggle('is-active', b.dataset.tema === t); b.setAttribute('aria-pressed', b.dataset.tema === t); }); };
  $$('[data-tema]').forEach((b) => { b.onclick = () => window.Montagna.setTheme(b.dataset.tema); });
  new MutationObserver(() => { temi(); figura(); }).observe(html, { attributes: true, attributeFilter: ['data-ui-theme', 'data-ui-stagione'] }); temi();

  /* ricerca: vuota propone le scorciatoie, scritta cerca in sezioni, clienti e progetti */
  const cerca = $('#cerca'), trovati = $('#trovati'), mostra = (v) => { trovati.hidden = !v; };
  const cercaOra = () => {
    const q = cerca.value.trim().toLowerCase(), tutto = [...VOCI.filter(Boolean).map((v) => [v[0], v[1], 'Sezione']), ...P.map((p) => ['contenitori', p.descrizione, p.cliente])];
    const l = q ? tutto.filter((x) => (x[1] + ' ' + x[2]).toLowerCase().includes(q)).slice(0, 6) : [['preventivi', 'Preventivi da fare', '2'], ['preventivi', 'Preventivi da confermare', '1'], ['fatture', 'Fatture scadute', '3'], ['contenitori', 'Progetti aperti', '10']];
    trovati.innerHTML = (q ? '' : '<p>Vai a</p>') + (l.map((x) => `<a class="ui-dropdown-item" href="#${x[0]}">${x[1]}<small>${x[2]}</small></a>`).join('') || '<p>Nessun risultato. Prova con il nome del cliente.</p>'); mostra(true);
  };
  cerca.onfocus = cerca.oninput = cercaOra;
  $('.gs-cerca').addEventListener('focusout', (e) => { if (!e.currentTarget.contains(e.relatedTarget)) mostra(false); });
  $('.gs-cerca').addEventListener('keydown', (e) => { const l = $$('a', trovati), i = l.indexOf(document.activeElement); if (e.key === 'Escape') { mostra(false); cerca.blur(); } else if (e.key === 'ArrowDown') { e.preventDefault(); l[Math.min(i + 1, l.length - 1)]?.focus(); } else if (e.key === 'ArrowUp') { e.preventDefault(); (i > 0 ? l[i - 1] : cerca).focus(); } else if (e.key === 'Enter' && e.target === cerca) l[0]?.click(); });
  document.addEventListener('keydown', (e) => { if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); cerca.focus(); } });

  /* ---------- dashboard ---------- */
  const moneta = (t) => String(t).replace(/ (€|h)$/, '<i>$1</i>');
  const num = (a, b, c, r, card) => `<div class="gs-num${card ? ` ui-card ui-card-surface${r ? ' is-alert' : ''}` : ''}"><p>${a}</p><b class="${r ? 'rosso' : ''}">${moneta(b)}</b><small>${c}</small></div>`;
  const testa = (id, t, tot) => `<div class="gs-testa"><h2 id="${id}">${t}</h2><span>${tot}</span></div>`;
  const FATTURE = [['Studio Legale Ferri', 41, 2400, 22], ['Cantina Valbruna', 43, 1900, 9], ['Palestra Kinetic', 44, 1800, 4]], SCADENZE = [['Dominio palestrakinetic', 'Palestra Kinetic', '2026-12-09'], ['Certificato SSL', 'Emporio Sette', '2026-12-14']], PREVENTIVI = [['Da fare', 'var(--ui-roccia-scura)', [['Ferramenta Bassi', 'Catalogo online', 3400], ['Farmacia Centrale', 'Prenotazione visite', 1200]]], ['Da confermare', 'var(--ui-roccia)', [['Cooperativa Il Faro', 'Area soci', 2100]]]];
  /* il totale al centro a sinistra, a destra ciò che lo compone */
  const fascia = (id, t, tot, nota, corpo) => `<section class="ui-card ui-card-surface gs-fascia" aria-labelledby="${id}"><div class="gs-num gs-totale"><h2 id="${id}">${t}</h2><b>${moneta(tot)}</b><small>${nota}</small></div><div>${corpo}</div></section>`;
  const fatture = () => { const max = Math.max(30, ...FATTURE.map((f) => f[3])); return fascia('h-f', 'Fatture da incassare', eur(somma(FATTURE, (f) => f[2])), `${pl(FATTURE.length, 'fattura', 'fatture')}, tutte in ritardo`, `<ul class="gs-fatture">${FATTURE.map(([c, n, e, d]) => `<li><p><a href="#fatture">${c}</a><small>Fattura ${n}</small></p><p class="gs-attesa"><small>${d} giorni di ritardo</small><i><i style="width:${d / max * 100}%"></i></i></p><b>${eur(e)}</b><button class="ui-btn ui-btn-soft ui-btn-sm" type="button" data-sollecita="${c}" aria-label="Sollecita ${c}, fattura ${n}">Sollecita</button></li>`).join('')}</ul>`); };
  const scadenze = () => `<section class="ui-card ui-card-surface" aria-labelledby="h-s">${testa('h-s', 'Scadenze', SCADENZE.length)}<ul class="gs-giorni">${SCADENZE.map(([a, c, d]) => { const q = iso(d); return `<li><time class="ui-sunken" datetime="${d}"><b>${q.getDate()}</b>${q.toLocaleDateString('it-IT', { month: 'short' })}</time><p><a href="#scadenze">${a}</a><small>${c}</small></p><span>${quando(fra(q))}</span></li>`; }).join('')}</ul></section>`;
  const preventivi = () => `<section class="ui-card ui-card-surface" aria-labelledby="h-p">${testa('h-p', 'Preventivi', eur(somma(PREVENTIVI, (q) => somma(q[2], (x) => x[2]))))}<div class="gs-quote">${PREVENTIVI.map(([t, c, l]) => { const e = somma(l, (x) => x[2]); return `<div style="flex:${e} 1 0"><i style="background:${c}"></i><small>${t}</small><b>${eur(e)}</b></div>`; }).join('')}</div><ul class="gs-lista">${PREVENTIVI.map(([t, , l]) => l.map(([c, d, e]) => `<li><a href="#preventivi">${c}</a><span>${eur(e)}</span><small>${d}</small><small>${t.toLowerCase()}</small></li>`).join('')).join('')}</ul></section>`;
  const uscita = () => { const tasse = U.filter((u) => u.tassa), altre = U.filter((u) => !u.tassa), max = Math.max(...tasse.map((u) => u.e)), costo = (l) => eur(somma(l, (u) => u.e)), al = (u) => `<small class="${fra(u.al) < 0 ? 'rosso' : ''}">${g(u.al)}, ${quando(fra(u.al))}</small>`;
    return fascia('h-t', 'Tasse in arrivo', costo(tasse), `${pl(tasse.length, 'versamento', 'versamenti')}, il primo il ${g(tasse[0].al)}`, `<ul class="gs-valli">${tasse.map((u, i) => `<li><svg viewBox="0 0 160 66" aria-hidden="true"><path d="${profilo(80, 0, u.e / max * 62, i, 1)}" fill="var(--ui-roccia-scura)"/></svg><b>${moneta(eur(u.e))}</b><span>${u.nome}</span>${al(u)}</li>`).join('')}</ul><div class="gs-altre"><p>Altre spese <b>${costo(altre)}</b></p><ul>${altre.map((u) => `<li><span>${u.nome}</span><b>${eur(u.e)}</b>${al(u)}</li>`).join('')}</ul></div>`); };
  const pacchetti = () => { const l = P.filter((p) => p.s === 'pkg'); return l.length ? `<section class="ui-card ui-card-surface" aria-labelledby="h-k">${testa('h-k', 'Pacchetti a consumo', `${ore(somma(l, (p) => p.residue))} residue`)}<ul class="gs-pacchetti">${l.map((p) => `<li><p><a href="#contenitori">${p.cliente}</a><small>${p.descrizione}</small></p><div><p><b>${ore(p.usate)}</b> di ${ore(p.ore)}</p><div class="gs-ore"><i style="width:${Math.min(100, quota(p) * 100)}%;background:${tinta(p)}"></i><s></s></div><small class="${margine(p) < 0 ? 'rosso' : ''}">${quota(p) >= PAREGGIO ? 'Da rinnovare' : `Rinnovo tra ${ore(PAREGGIO * p.ore - p.usate)}`}, ${testoM(p).toLowerCase()}</small></div></li>`).join('')}</ul></section>` : ''; };
  let aperto = matchMedia('(max-width: 760px)').matches;
  const FILTRI = [['Tutti', () => 1], ['A rischio', rischio], ['In scadenza', (p) => p.s === 'soon'], ['In linea', (p) => p.s === 'ok'], ['A consumo', (p) => p.s === 'pkg'], ['Senza data', (p) => p.s === 'none']];
  let filtro = 0;
  const elenco = () => {
    $('#filtri').innerHTML = FILTRI.map(([t, f], i) => `<button type="button" class="ui-btn ui-btn-ghost ui-btn-sm${i === filtro ? ' is-active' : ''}" aria-pressed="${i === filtro}" data-f="${i}">${t} <span>${P.filter(f).length}</span></button>`).join('');
    $('#righe').innerHTML = P.filter(FILTRI[filtro][1]).map((p) => `<tr><td><a href="#contenitori">${p.cliente}</a><small>${p.descrizione}</small></td>
      <td>${p.al ? g(p.al) : '–'}<small class="${p.giorni < 0 ? 'rosso' : ''}">${p.al ? quando(p.giorni) : p.s === 'pkg' ? 'a consumo' : 'data da inserire'}</small></td>
      <td>${ore(p.usate)} <span class="quieto">di ${ore(p.ore)}</span><div class="gs-ore"><i style="width:${Math.min(100, quota(p) * 100)}%;background:${tinta(p)}"></i></div><small class="${margine(p) < 0 ? 'rosso' : ''}">${testoM(p)}</small></td>
      <td class="d"><b>${eur(p.importo)}</b></td></tr>`).join('');
  };
  function dashboard() {
    const n = consegne()[0], pr = P.filter((p) => p.tipo === 'Progetto'), fine = new Date(oggi.getFullYear(), oggi.getMonth() + 1, 0), mese = pr.filter((p) => p.al && p.al <= fine), bl = pr.filter(rischio), tot = (l) => eur(somma(l, (p) => p.importo)), persi = P.filter((p) => margine(p) < 0), critici = P.filter(rischio).length, ruggine = usura(n);
    return `<h1 class="gs-nascosto">Progetti aperti</h1>
    <section class="gs-prima" aria-label="Prossima consegna e importi">
      <div class="ui-card ui-bolts gs-prossima${ruggine ? ' ui-worn' : ''}" data-ui-theme="dark"${ruggine ? ` data-ui-worn="${ruggine}"` : ''}><p>Prossima consegna</p><b>${n.cliente}</b><p><strong>${g(n.al)}, ${quando(n.giorni)}</strong></p><p>${n.residue < 0 ? `Superate di ${ore(-n.residue)}` : `Restano ${ore(n.residue)}`}${quota(n) > PAREGGIO ? ', oltre il pareggio' : ruggine ? '' : ', in linea'}</p></div>
      ${num('Fatturato da sbloccare', tot(pr), `chiudendo ${pl(pr.length, 'progetto', 'progetti')}`, 0, 1)}${num(`Entro fine ${fine.toLocaleDateString('it-IT', { month: 'long' })}`, tot(mese), pl(mese.length, 'consegna', 'consegne'), 0, 1)}${num('Progetti bloccati', tot(bl), bl.length ? `${bl.length} su ${pr.length}, a rischio o in ritardo` : 'nessuno a rischio', bl.length, 1)}
    </section>
    <section class="ui-chart-well gs-orizzonte" aria-labelledby="h-o"><div class="gs-testo"><h2 id="h-o">Orizzonte</h2><p class="gs-lettura" id="lettura"></p><div class="gs-dati"><span>Dati del ${g(oggi)}, ${D.aggiornato.slice(11)}</span><button class="ui-btn ui-btn-ghost ui-btn-icon ui-btn-sm" type="button" id="aggiorna" aria-label="Aggiorna i dati">${icona('refresh')}</button></div></div><svg id="fig" role="group" aria-label="Incassi, uscite e avanzamento dei progetti nel tempo"></svg><ul class="gs-legenda gs-stretta"><li><i class="su" style="background:var(--ui-roccia)"></i>incasso alla consegna</li><li><i style="background:var(--ui-roccia-scura)"></i>tasse</li><li><i style="background:var(--ui-roccia)"></i>altre spese</li></ul><ul class="gs-legenda gs-sotto"><li><i class="barra" style="background:var(--ui-roccia-scura)"></i>ore usate</li><li><i class="barra" style="background:var(--ui-fg)"></i>oltre metà</li><li><i class="barra" style="background:var(--ui-danger)"></i>oltre il pareggio, 75%</li><li><i class="barra" style="background:var(--resto)"></i>ore residue</li><li><i class="tacca"></i>consegna</li></ul></section>
    ${pacchetti()}
    <section class="ui-card ui-card-surface gs-somma" aria-label="Riepilogo">${num('Contenitori aperti', P.length, `di cui ${pl(P.filter((p) => p.tipo === 'Progetto').length, 'progetto', 'progetti')}`)}${num('A rischio o in ritardo', critici, critici ? `di cui ${P.filter((p) => p.s === 'late').length} in ritardo` : 'tutto in linea', critici)}${num('Ore residue', ore(somma(P, (p) => p.residue)), `su ${ore(somma(P, (p) => p.ore))} vendute`)}${num('Margine', eur(somma(P, margine)), persi.length ? `${persi.length} in perdita, ${eur(somma(persi, margine))}` : 'nessuno in perdita')}</section>
    <section class="ui-card ui-card-surface gs-elenco"><details class="ui-accordion-item" id="elenco"${aperto ? ' open' : ''}><summary class="ui-accordion-head"><h2>Progetti per priorità</h2><span>${P.length} aperti${critici ? `, ${critici} a rischio` : ''}</span><b>${eur(somma(P, (p) => p.importo))}</b></summary><div><div class="gs-filtri" id="filtri" role="group" aria-label="Filtra per stato"></div><table class="gs-tab"><thead><tr><th>Cliente</th><th>Consegna</th><th>Ore usate</th><th class="d">Importo</th></tr></thead><tbody id="righe"></tbody></table></div></details></section>
    ${fatture()}
    <div class="gs-coppia">${scadenze()}${preventivi()}</div>
    ${uscita()}`;
  }

  /* cime e valli: stessa pendenza e stessa scala in euro, così le altezze si confrontano */
  const punti = (k) => { const q = [.1, -.07, .05][k % 3]; return [[-1, 0], [-.62, .34 + q], [-.4, .52 + q], [0, 1], [.34, .6 - q], [.58, .46 - q], [1, 0]]; }, mezza = (h) => Math.max(h * 1.15, 5);
  const profilo = (x, b, h, k, v) => `M${punti(k).map(([t, y]) => `${x + mezza(h) * t},${b + v * h * y}`).join('L')}Z`;
  const altezza = (m, xx) => { const t = (xx - m.X) / mezza(m.a), p = punti(m.i), i = p.findIndex(([a]) => a >= t); if (t <= -1 || i < 1) return 0; const [a, ya] = p[i - 1], [c, yc] = p[i]; return m.a * (ya + (yc - ya) * (t - a) / (c - a)); };
  /* ogni cifra parte sopra la sua cima, prova a scostarsi di lato e tiene il posto più vicino: libero da altre cime, da altre cifre e dalla linea di oggi */
  const cartelli = (M, xo, W) => {
    const posti = [];
    [...M].sort((p, q) => q.a - p.a).forEach((m) => {
      const w = m.t.length * 7.9;
      posti.push([0, -.2, .2, -.4, .4].map((k) => {
        const x0 = m.X + (k - .5) * w, x1 = x0 + w; let su = m.a;
        for (let xx = x0 - 3; xx <= x1 + 3; xx += 3) M.forEach((q) => { su = Math.max(su, altezza(q, xx)); });
        while (posti.some((p) => x0 < p.x1 + 5 && x1 > p.x0 - 5 && Math.abs(su - p.su) < 17)) su += 3;
        const filo = M.some((q) => q !== m && q.a < su && q.X > x0 - 4 && q.X < x1 + 4) || posti.some((p) => m.X > p.x0 - 4 && m.X < p.x1 + 4 && su > p.su);
        return { ...m, x0, x1, su, costo: su - m.a + Math.abs(k) * 8 + (filo ? 30 : 0) + (x0 - 3 < xo && x1 + 3 > xo ? 40 : 0) + (x0 < 0 || x1 > W ? 999 : 0) };
      }).sort((p, q) => p.costo - q.costo)[0]);
    });
    return posti;
  };
  const NEVE = { inverno: .34, primavera: .66, estate: 2, autunno: .84 }, uscite = () => U.filter((u) => u.al >= oggi).sort((a, b) => a.al - b.al);
  const riposo = () => { const u = uscite(), vecchie = somma(U.filter((x) => x.al < oggi), (x) => x.e); return `Alle consegne entrano <b>${eur(somma(cime(), (p) => p.importo))}</b>, entro il ${g(u.at(-1).al)} escono <b>${eur(somma(u, (x) => x.e))}</b>${vecchie ? `, più ${eur(vecchie)} già scaduti` : ''}.`; };
  let info = {};
  function figura() {
    const fig = $('#fig'); if (!fig) return;
    const W = fig.clientWidth, s = W < 640, L = s ? 0 : 230, R = s ? 0 : 54, l = consegne(), pk = P.filter((p) => p.s === 'none'), C = cime(), E = uscite(), A = s ? Math.min(120, W * .3) : Math.min(200, W * .17), max = Math.max(...C.map((p) => p.importo), ...E.map((u) => u.e));
    const t0 = new Date(Math.min(oggi, ...(s ? C.map((p) => +p.al) : l.map((p) => +p.da))) - (s ? 26 : 1) * GIORNO), t1 = new Date(Math.max(...l.map((p) => +p.al), +oggi + 60 * GIORNO) + 3 * GIORNO), x = (d) => L + (d - t0) / (t1 - t0) * (W - L - R), xo = x(oggi);
    const M = cartelli(C.map((p, i) => ({ p, i, X: x(p.al), a: p.importo / max * A, t: eur(p.importo) })), xo, W), B = Math.max(...M.map((m) => m.su)) + 24;
    const V = Math.max(...E.map((u) => u.e)) / max * A, asse = B + V + 58, rh = 46, top = asse + 14, hp = top + (l.length + pk.length) * rh, H = s ? asse + 4 : hp, neve = NEVE[html.dataset.uiStagione || window.Montagna.stagioneDi()];
    info = {}; const segni = []; let testi = '', h = `<defs>${C.map((p, i) => `<clipPath id="cp${i}"><path d="${profilo(x(p.al), B, p.importo / max * A, i, -1)}"/></clipPath>`).join('')}</defs>`;
    if (!s) for (let d = new Date(t0.getFullYear(), t0.getMonth(), 1); d < t1; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() < 15 ? 15 : 32 - new Date(d.getFullYear(), d.getMonth(), 32).getDate() + 1)) if (d > t0) { const X = x(d); h += `<line x1="${X}" x2="${X}" y1="${asse}" y2="${hp - 8}" stroke="var(--ui-line)" stroke-opacity=".7"/>`; if (Math.abs(X - xo) > 46) h += `<text class="q" x="${X}" y="${asse - 6}" text-anchor="middle">${g(d)}</text>`; }
    M.forEach(({ p, i, X, a, t, x0, x1, su }) => {
      const yn = B - A * neve, y = B - su - 8;
      let z = `M${X - 260},-5L${X - 260},${yn}`; for (let k = 0; k <= 26; k++) z += `L${X - 260 + k * 20},${yn + (k % 2 ? 11 : -4) + (k % 3) * 3}`; z += `L${X + 260},-5Z`;
      info['c' + p.codice] = `<b>${p.cliente}</b>, ${p.descrizione}. Entrano ${t} il ${g(p.al)}, ${quando(p.giorni)}.`;
      h += `<g class="forma" data-h="c${p.codice}" data-p="${p.codice}"><path d="${profilo(X, B, a, i, -1)}" fill="var(--ui-roccia)"/><g clip-path="url(#cp${i})"><path d="${z}" fill="var(--ui-neve)"/></g><path d="${profilo(X, B, a, i, -1)}" fill="none" stroke="var(--ui-roccia-scura)" stroke-opacity=".55" stroke-linejoin="round"/></g>`;
      segni.push([p.al, `<a class="segno" href="#contenitori" data-h="c${p.codice}" data-p="${p.codice}" aria-label="${p.cliente}, ${t}, ${g(p.al)}"><rect class="presa" x="${x0 - 5}" y="${y - 16}" width="${x1 - x0 + 10}" height="23" rx="6"/></a>`]);
      if (su - a > 8) testi += `<line x1="${X}" x2="${X}" y1="${B - a - 2}" y2="${y + 5}" stroke="var(--ui-roccia-scura)"/>`;
      testi += `<text class="alone ${p.giorni < 0 ? 'r' : 'f'}" x="${(x0 + x1) / 2}" y="${y}" text-anchor="middle">${t}</text>`;
    });
    /* le cifre stanno su due righe: prima le uscite più alte, quelle senza posto si leggono nell'elenco */
    const righe = [[], []], posto = new Map();
    [...E].sort((a, b) => b.e - a.e).forEach((u) => { const X = x(u.al), w = eur(u.e).length * 7.4 / 2 + 3, n = righe.findIndex((q) => X + w <= W + 4 && q.every(([a, b]) => X + w < a || X - w > b)); if (n >= 0) { righe[n].push([X - w, X + w]); posto.set(u, n); } });
    E.map((u, i) => ({ u, i })).sort((a, b) => b.u.e - a.u.e).forEach(({ u, i }) => {
      const X = x(u.al), a = Math.max(u.e / max * A, 3), t = eur(u.e), n = posto.get(u) ?? -1, w = n < 0 ? 12 : t.length * 3.9 + 4, y = n < 0 ? B + 2 : B + V + 1 + n * 16;
      info['u' + i] = `<b>${u.nome}</b>. Escono ${t} il ${g(u.al)}, ${quando(fra(u.al))}.`;
      h += `<g class="forma" data-h="u${i}"><rect x="${X - 11}" y="${B}" width="22" height="${y - B}" fill="transparent"/><path d="${profilo(X, B, a, i, 1)}" fill="${u.tassa ? 'var(--ui-roccia-scura)' : 'var(--ui-roccia)'}" stroke="var(--ui-bg)"/></g>`;
      segni.push([u.al, `<a class="segno" href="#spese" data-h="u${i}" aria-label="${u.nome}, uscita di ${t}, ${g(u.al)}"><rect class="presa" x="${X - w}" y="${y}" width="${2 * w}" height="${n < 0 ? a + 8 : 20}" rx="6"/></a>`]);
      if (n >= 0) testi += `<text class="alone" x="${X}" y="${B + V + 16 + n * 16}" text-anchor="middle">${t}</text>`;
    });
    h += segni.sort((a, b) => a[0] - b[0]).map((q) => q[1]).join('');
    if (!s) h += [['incasso alla consegna', -14, 'var(--ui-roccia)', 'M0,0h11l-5.5,-8z'], ['tasse', 22, 'var(--ui-roccia-scura)', 'M0,-8h11l-5.5,8z'], ['altre spese', 41, 'var(--ui-roccia)', 'M0,-8h11l-5.5,8z']].map(([t, y, c, d]) => `<path class="chiave" transform="translate(0 ${B + y})" d="${d}" fill="${c}"/><text class="q" x="18" y="${B + y}">${t}</text>`).join('');
    h += `<line class="terra" x1="0" x2="${W}" y1="${B}" y2="${B}" stroke="var(--ui-roccia-scura)" stroke-width="1.5" pointer-events="none"/><path d="M${xo},16V${asse - 20}${s ? '' : `M${xo},${asse}V${hp - 8}`}" stroke="var(--ui-fg)" stroke-dasharray="3 4" fill="none" pointer-events="none"/><g pointer-events="none">${testi}</g><text class="f alone" x="${xo}" y="${asse - 6}" text-anchor="middle">oggi</text>`;
    const riga = (p, y) => {
      const a = p.al ? x(p.da) : xo, b = p.al ? x(p.al) : W - R, w = Math.max(6, b - a), by = y + 14, tardi = p.giorni < 0 && p.al, data = p.al ? g(p.al) : 'data da inserire', cl = margine(p) < 0 ? 'r' : '';
      info['r' + p.codice] = `<b>${p.cliente}</b>, ${p.descrizione}. ${ore(p.usate)} di ${ore(p.ore)}, ${testoM(p).toLowerCase()}.`;
      h += `<a class="riga" href="#contenitori" data-h="r${p.codice}" data-p="${p.codice}" aria-label="${p.cliente}, ${p.descrizione}. ${testoM(p)}. ${data}"><rect class="presa" x="-12" y="${y - 4}" width="${W + 24}" height="${rh - 2}" rx="8"/><text class="n" x="0" y="${y + 14}">${p.cliente}</text>`;
      h += `<text class="${cl}" x="0" y="${y + 32}">${testoM(p)}</text>`;
      if (p.al) {
        h += `<rect x="${a}" y="${by}" width="${w}" height="10" rx="5" fill="var(--resto)"/>${p.usate ? `<rect x="${a}" y="${by}" width="${Math.max(6, w * Math.min(1, quota(p)))}" height="10" rx="5" fill="${tinta(p)}"/>` : ''}`;
        if (w > 60) h += `<rect x="${a + w * PAREGGIO - 1}" y="${by}" width="2" height="10" fill="var(--ui-bg)"/>`;
        h += `<rect x="${b - 1}" y="${by - 5}" width="2" height="20" fill="var(--ui-fg)"/>`;
      } else h += `<path d="M${xo + 116},${by + 5}H${b}" stroke="var(--ui-roccia)" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round"/>`;
      h += `<text class="alone ${tardi ? 'r' : ''}" x="${tardi ? Math.max(b, xo) + 9 : (p.al ? b : xo) + 9}" y="${by + 10}">${data}</text></a>`;
    };
    if (!s) [...l, ...pk].forEach((p, i) => riga(p, top + i * rh));
    fig.setAttribute('viewBox', `0 0 ${W} ${H}`); fig.style.height = H + 'px'; fig.innerHTML = h;
    const q = $('#lettura'); q.style.minHeight = ''; q.style.minHeight = Math.max(...[riposo(), ...Object.values(info).map((t) => t + ' Apri')].map((t) => { q.innerHTML = t; return q.offsetHeight; })) + 'px'; leggi(null);
  }
  let letto = null;
  const legame = (e) => $(`#fig a[data-h="${e.dataset.h}"]`);
  const leggi = (e, tocco) => { const fig = $('#fig'), { h, p } = e?.dataset || {}; letto = tocco ? h : null; $('#lettura').innerHTML = e ? info[h] + (tocco ? ` <a href="${legame(e).getAttribute('href')}">Apri</a>` : '') : riposo(); $$('[data-h]', fig).forEach((q) => q.classList.toggle('su', !!e && (q.dataset.h === h || (!!p && q.dataset.p === p)))); fig.classList.toggle('scelta', !!$('.forma.su', fig)); };

  /* ---------- elenchi e modulo: due sagome per tutte le sezioni ---------- */
  const EL = {
    clienti: ['Clienti', 'Nuovo cliente', ['Cliente', 'Codice', 'Contenitori aperti', 'Da incassare'], P.filter((p, i) => P.findIndex((q) => q.cliente === p.cliente) === i).map((p) => [p.cliente, p.codice.split('-')[2], P.filter((q) => q.cliente === p.cliente).length, eur(somma(P.filter((q) => q.cliente === p.cliente), (q) => q.importo))])],
    contenitori: ['Contenitori', 'Nuovo contenitore', ['Cliente', 'Consegna', 'Lavoro', 'Importo'], P.map((p) => [p.cliente, p.al ? g(p.al) : '–', p.descrizione, eur(p.importo)])],
    ore: ['Ore', 'Aggiungi ore', ['Cliente', 'Ore', 'Attività', 'Data'], [['Osteria del Ponte', '1,5 h', 'Modulo prenotazioni', '30 nov'], ['Agriturismo Le Querce', '2 h', 'Testi in inglese', '30 nov'], ['Cantina Valbruna', '0,75 h', 'Schede vini', '27 nov']]],
    preventivi: ['Preventivi', 'Nuovo preventivo', ['Cliente', 'Importo', 'Lavoro', 'Stato'], [['Ferramenta Bassi', '3.400 €', 'Catalogo online', 'Da fare'], ['Farmacia Centrale', '1.200 €', 'Prenotazione visite', 'Da fare'], ['Cooperativa Il Faro', '2.100 €', 'Area soci', 'Da confermare']]],
    fatture: ['Fatture', 'Nuova fattura', ['Cliente', 'Importo', 'Numero', 'Scadenza'], [['Studio Legale Ferri', '2.400 €', '41', '9 nov'], ['Cantina Valbruna', '1.900 €', '43', '22 nov'], ['Palestra Kinetic', '1.800 €', '44', '27 nov']]],
    spese: ['Spese', 'Nuova spesa', ['Voce', 'Importo', 'Tipo', 'Data'], U.map((u) => [u.nome, eur(u.e), u.tassa ? 'Tasse' : 'Altro', g(u.al)])],
    scadenze: ['Scadenze', 'Nuova scadenza', ['Voce', 'Data', 'Cliente', 'Prezzo'], [['Dominio palestrakinetic', '9 dic', 'Palestra Kinetic', '35 €'], ['Certificato SSL', '14 dic', 'Emporio Sette', '60 €']]],
    servizi: ['Servizi', 'Nuovo servizio', ['Servizio', 'Prezzo', 'Tipo', 'Durata'], [['Pacchetto 10 ore', '500 €', 'Pacchetto', '12 mesi'], ['Canone social', '300 €', 'Abbonamento', '1 mese']]],
  };
  const sezione = (k) => { const [t, nuovo, col, r] = EL[k]; return `<header class="gs-capo"><h1>${t}</h1><div><a class="ui-btn ui-btn-soft" href="#${k}/nuovo">${nuovo}</a></div></header><section class="ui-card ui-card-surface"><table class="gs-tab"><thead><tr>${col.map((c, i) => `<th class="${i === 3 ? 'd' : ''}">${c}</th>`).join('')}</tr></thead><tbody>${r.map((x, n) => `<tr>${x.map((c, i) => `<td class="${i === 3 ? 'd' : ''}"${i && /^[\d–]/.test(c) && !/[€h]$/.test(c) ? ` data-l="${col[i]}"` : ''}>${i ? c : `<a href="#${k}/${n}">${c}</a>`}</td>`).join('')}</tr>`).join('')}</tbody></table><p class="quieto" style="margin-top:14px;font-size:14px">${pl(r.length, 'riga', 'righe')}</p></section>`; };
  const campo = (id, t, c, largo) => `<div class="ui-field${largo ? ' largo' : ''}"><label class="ui-form-label" for="${id}">${t}</label>${c}</div>`;
  const modulo = (k, chi) => { const reg = k === 'ore' && chi === 'nuovo', [t, nuovo, col, righe] = EL[k], riga = righe[chi], val = (i) => (riga ? ` value="${riga[i]}"` : ''); return `<header class="gs-capo"><nav aria-label="Percorso"><a href="#${k}">${t}</a></nav><h1>${riga ? riga[0] : nuovo}</h1></header><section class="ui-card ui-card-surface gs-foglio"><form class="gs-modulo" data-torna="${k}">${reg
    ? campo('f1', 'Progetto', `<select class="ui-select" id="f1">${P.map((p) => `<option value="${p.codice}">${p.cliente}, ${p.descrizione}</option>`).join('')}</select>`, 1) + campo('f2', 'Data', `<input class="ui-input" id="f2" type="date" value="${D.oggi}">`) + campo('f3', 'Ore', '<input class="ui-input" id="f3" type="number" min="0.25" step="0.25" value="0.5" required>') + campo('f4', 'Attività', '<textarea class="ui-textarea" id="f4" rows="3"></textarea>', 1)
    : col.map((c, i) => campo(`f1${i}`, c, `<input class="ui-input" id="f1${i}"${val(i)}${i ? '' : ' required'}>`)).join('') + campo('f4', 'Note', '<textarea class="ui-textarea" id="f4" rows="3"></textarea>', 1)}<div class="gs-azioni largo"><button class="ui-btn ui-btn-primary" type="submit">Salva</button><a class="ui-btn ui-btn-ghost" href="#${k}">Annulla</a></div></form></section>`; };

  /* ---------- cambio pagina: si spegne e si riaccende solo <main> ---------- */
  const pagina = $('#pagina'), attesa = (ms) => new Promise((r) => { setTimeout(r, ms); }), ferma = () => matchMedia('(prefers-reduced-motion:reduce)').matches || window.Montagna.motionMode() !== 'full';
  let giro = 0;
  async function apri(primo) {
    const n = ++giro, [k, sotto] = (location.hash.slice(1) || 'dashboard').split('/'), voce = EL[k] ? k : 'dashboard', muovi = !primo && !ferma();
    $$('#voci a').forEach((a) => { if (a.dataset.v === voce) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    mostra(false); if ($('#barra').classList.contains('is-open')) window.Montagna.close($('#barra')); $$('.ui-dropdown.is-open [data-ui-toggle]').forEach((b) => b.click());
    if (muovi) { pagina.classList.remove('ui-wake-in'); pagina.setAttribute('data-ui-asleep', ''); pagina.classList.add('ui-asleep'); await attesa(280); if (n !== giro) return; }
    pagina.innerHTML = EL[k] ? (sotto ? modulo(k, sotto) : sezione(k)) : dashboard();
    if (voce === 'dashboard') { elenco(); figura(); }
    document.title = `${$('h1', pagina).textContent} · Gestionale`; if (!primo) { scrollTo(0, 0); pagina.focus({ preventScroll: true }); }
    pagina.classList.remove('ui-asleep'); pagina.removeAttribute('data-ui-asleep');
    if (muovi) { pagina.classList.add('ui-wake-in'); await attesa(1000); if (n === giro) pagina.classList.remove('ui-wake-in'); }
  }
  addEventListener('hashchange', () => apri());
  pagina.addEventListener('click', (e) => { const f = e.target.closest('[data-f]'); if (f) { filtro = +f.dataset.f; elenco(); $(`[data-f="${filtro}"]`).focus(); } else if (e.target.closest('[data-sollecita]')) window.Montagna.toast(`Sollecito per ${e.target.closest('[data-sollecita]').dataset.sollecita} pronto da inviare.`); else if (e.target.closest('#aggiorna')) window.Montagna.toast('Dati aggiornati.'); });
  /* mouse e tastiera leggono passando. Il dito non passa: il primo tocco legge, il secondo apre */
  const segno = (e) => e.target.closest?.('#fig [data-h]') || null; let dito = false;
  pagina.addEventListener('pointerdown', (e) => { dito = e.pointerType === 'touch'; });
  pagina.addEventListener('keydown', () => { dito = false; });
  ['pointerover', 'focusin'].forEach((t) => pagina.addEventListener(t, (e) => { if ($('#fig') && !dito && e.pointerType !== 'touch') leggi(segno(e)); }));
  pagina.addEventListener('pointerleave', () => { if ($('#fig') && !dito) leggi(null); });
  pagina.addEventListener('click', (e) => {
    const a = segno(e); if (!$('#fig')) return;
    if (dito && a && a.dataset.h !== letto) { e.preventDefault(); leggi(a, true); }
    else if (a?.matches('.forma')) location.hash = legame(a).getAttribute('href');
    else if (dito && !a && !e.target.closest('#lettura')) leggi(null);
  });
  pagina.addEventListener('submit', (e) => {
    e.preventDefault(); const f = e.target; let testo = 'Salvato.', opz = {};
    if ($('#f3', f)) { const p = P.find((q) => q.codice === $('#f1', f).value), n = +$('#f3', f).value, cambia = (v) => { p.usate += v; p.residue = p.ore - p.usate; }; cambia(n); const nuova = [p.cliente, ore(n), $('#f4', f).value.trim() || p.descrizione, g(iso($('#f2', f).value) || oggi)], l = EL.ore[3]; l.unshift(nuova); testo = `${ore(n)} su ${p.cliente}.`; opz = { action: 'Annulla', onAction: () => { cambia(-n); l.splice(l.indexOf(nuova), 1); if (location.hash === '#ore') pagina.innerHTML = sezione('ore'); rifai(); } }; }
    location.hash = f.dataset.torna; window.Montagna.toast(testo, opz);
  });
  pagina.addEventListener('toggle', (e) => { if (e.target.id === 'elenco') aperto = e.target.open; }, true);
  const rifai = () => { letture(); if ($('#fig')) { pagina.innerHTML = dashboard(); elenco(); figura(); } };
  $('#valori').onclick = () => { giroL = (giroL + 1) % 3; letture(); };
  /* stati della prossima consegna: le date slittano tutte insieme, le ore sono quelle del primo progetto */
  const P0 = P.map((p) => ({ ...p })), CASI = [['in ritardo'], ['in linea', 14, 10], ['si avvicina', 9, 10], ['oltre il budget', 14, 19], ['ore finite', 14, 25]]; let caso = 0;
  $('#regola').onclick = (e) => {
    caso = (caso + 1) % CASI.length; const [t, k, u] = CASI[caso]; e.currentTarget.textContent = `Consegna ${t}`;
    P.forEach((p, i) => { const o = P0[i]; Object.assign(p, o); if (!k) return; if (!i) p.usate = u; if (i === 2) p.usate = 9; p.residue = p.ore - p.usate; if (!o.al) return; p.al = new Date(o.al.getFullYear(), o.al.getMonth(), o.al.getDate() + k); p.giorni = fra(p.al); p.s = p.giorni < 0 ? 'late' : p.giorni <= 7 ? 'soon' : 'ok'; });
    rifai();
  };
  let largo = 0; new ResizeObserver(() => { const w = pagina.clientWidth; if (w !== largo) { largo = w; figura(); } }).observe(pagina);
  if (new URLSearchParams(location.search).has('nudo')) html.classList.add('nudo');
  apri(true); document.fonts?.ready.then(figura);
})();
