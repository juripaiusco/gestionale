'use strict';
/* Dashboard progetti aperti: copia dal vault (public/assets/app.js) adattata a _test:
   legge i dati fittizi di data.js (window.PA_DATA) al posto di api/progetti.php. */
(() => {
  const REFRESH_MS = 5 * 60 * 1000;
  const BREAKEVEN = 0.75; // pareggio: 50% delle ore vendute paga la persona, 25% l'azienda, il resto è utile
  const RENEW = 0.75; // pacchetti ore senza deadline: da rinnovare da qui (SOGLIA_RINNOVO in aggiorna.py)

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const iso = (s) => { if (!s) return null; const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const fmt = (d) => (d ? d.toLocaleDateString('it-IT', { day: 'numeric', month: 'short' }) : '–');
  const h = (n) => (n == null ? '–' : (Math.round(n * 10) / 10).toLocaleString('it-IT') + ' h');
  const eur = (n) => (n == null ? '–' : (n < 0 ? '−' : '') + String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' €');
  const daysTxt = (n) => (n == null ? '' : n < 0 ? `scaduta da ${-n} gg` : n === 0 ? 'oggi' : n === 1 ? 'domani' : `tra ${n} gg`);
  const isRisk = (p) => p.st[1] === 'risk' || p.st[1] === 'late';
  // Pacchetto ore senza deadline (saldato a fine lavoro): stato da aggiorna.py
  const isPkg = (p) => p.st[1] === 'pkg' || p.st[1] === 'renew' || p.st[1] === 'renew-x';
  const isRenew = (p) => p.st[1] === 'renew' || p.st[1] === 'renew-x';
  const pct = (p) => (p.sold ? (p.used / p.sold) * 100 : 0);
  // Fascia di consumo ore sul preventivo: fino al 50% utile pieno, oltre il 75% in perdita
  const band = (p) => { const r = pct(p) / 100; return r <= 0.5 ? 'ok' : r <= 0.75 ? 'warn' : 'over'; };
  const margin = (p) => {
    if (!p.sold) return null;
    const hrs = BREAKEVEN * p.sold - (p.used || 0);
    const eurv = p.amount == null ? null : hrs * (p.amount / p.sold);
    return { hrs, eur: eurv, cls: hrs < 0 ? 'loss' : hrs < 0.1 * p.sold ? 'thin' : 'gain' };
  };
  const marginTxt = (p, short) => {
    const m = margin(p);
    if (!m) return { txt: '', cls: '' };
    const ee = m.eur == null ? '' : eur(Math.abs(m.eur)), hh = h(Math.abs(m.hrs));
    const txt = m.cls === 'loss' ? `In perdita${ee ? ' di ' + ee : ''}` + (short ? '' : ` · ${hh} oltre`)
      : `Margine${ee ? ' ' + ee : ''}` + (short ? '' : ` · ${hh} prima della perdita`);
    return { txt, cls: m.cls };
  };
  // Per i pacchetti da rinnovare il promemoria prende il posto del margine
  const renewTxt = (p, short) => {
    if (!isRenew(p)) return marginTxt(p, short);
    const done = p.st[1] === 'renew-x';
    return { txt: (done ? 'Esaurito' : 'Da rinnovare') + (short ? '' : ' · sentire il cliente'), cls: done ? 'loss' : 'thin' };
  };

  let D = null, projects = [], today = new Date(), filter = 'all';
  let first = true; // animazione d'ingresso solo al primo render
  const delay = (el, ms) => el.style.setProperty('--d', ms + 'ms'); // CSSOM: consentito dalla CSP

  /* ---------- Dati ---------- */
  function load() {
    const btn = $('reload');
    btn.disabled = true;
    btn.classList.add('is-loading');
    try {
      const body = window.PA_DATA; // _test: dati fittizi, niente API/login
      if (!body) throw new Error('data.js mancante');
      D = body;
      today = iso(D.oggi) || new Date();
      projects = (D.progetti || []).map((p) => ({
        code: p.codice, client: p.cliente, type: p.tipo || '', parent: p.padre || '', desc: p.descrizione, sold: p.ore, used: p.usate || 0,
        left: p.residue, prio: p.priorita, start: iso(p.inizio), dl: iso(p.deadline), amount: p.importo ?? null,
        avail: p.disponibili, days: p.giorni, st: p.stato || ['–', 'none'],
      }));
      $('msg').innerHTML = '';
      render();
    } catch (err) {
      $('msg').innerHTML = `<p class="alert" role="alert">Impossibile caricare i dati: ${esc(err.message)}</p>`;
    } finally {
      btn.disabled = false;
      btn.classList.remove('is-loading');
    }
  }

  /* ---------- Card in alto e riepilogo ---------- */
  function render() {
    const byDl = projects.filter((p) => p.dl).sort((a, b) => a.dl - b.dl);
    const next = byDl[0];
    const a = new Date(D.aggiornato);
    $('fresh').textContent = 'Dati del ' + a.toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

    $('hdr').hidden = $('sum').hidden = !projects.length;
    if (next) {
      const n = next.days;
      $('next-client').textContent = next.client;
      $('next-when').textContent = n < 0 ? `scaduta da ${-n} ${n === -1 ? 'giorno' : 'giorni'}` : n === 0 ? 'oggi' : n === 1 ? 'domani' : `tra ${n} giorni`;
      $('next-when').classList.toggle('ok', n > 7);
      $('next-detail').textContent = `${fmt(next.dl)} · ${h(next.left)} da fare`;
    } else {
      $('next-client').textContent = projects.length ? 'Nessuna deadline' : 'Nessun progetto';
      $('next-when').textContent = '';
      $('next-detail').textContent = projects.length ? 'Inseriscile nella scheda Contenitori' : '';
    }

    // Fatturato da sbloccare: importo intero dei soli contenitori "Progetto" aperti
    const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    const prj = projects.filter((p) => p.type === 'Progetto' && p.amount != null);
    const sum = (l) => l.reduce((s, p) => s + p.amount, 0);
    const inMonth = prj.filter((p) => p.dl && p.dl <= monthEnd), blocked = prj.filter(isRisk);
    const pl = (n, one, many) => `${n} ${n === 1 ? one : many}`;
    $('m-total').textContent = eur(sum(prj));
    $('m-total-s').textContent = `chiudendo ${pl(prj.length, 'progetto aperto', 'progetti aperti')}`;
    $('m-month-l').textContent = 'Entro fine ' + monthEnd.toLocaleDateString('it-IT', { month: 'long' });
    $('m-month').textContent = eur(sum(inMonth));
    $('m-month-s').textContent = `${pl(inMonth.length, 'progetto', 'progetti')} con deadline nel mese`;
    $('m-blocked').textContent = eur(sum(blocked));
    $('m-blocked-s').textContent = `${pl(blocked.length, 'progetto', 'progetti')} a rischio o scaduti`;

    const risk = projects.filter(isRisk).length, late = projects.filter((p) => p.st[1] === 'late').length;
    const renew = projects.filter(isRenew).length;
    const cnt = { all: projects.length, risk, soon: 0, ok: 0, none: 0, pkg: projects.filter(isPkg).length };
    projects.forEach((p) => { if (p.st[1] in cnt && p.st[1] !== 'risk' && p.st[1] !== 'pkg') cnt[p.st[1]]++; });
    $('s-count').textContent = projects.length;
    $('s-count-s').textContent = `${cnt.ok} in linea, ${cnt.soon} in scadenza` + (renew ? `, ${renew} da rinnovare` : '');
    $('s-risk').textContent = risk;
    $('s-risk').classList.toggle('t-r', risk > 0);
    $('s-risk-s').textContent = late ? `di cui ${pl(late, 'scaduto', 'scaduti')}` : 'nessuno scaduto';
    $('s-left').textContent = h(projects.reduce((s, p) => s + Math.max(p.left || 0, 0), 0));
    $('s-left-s').textContent = `su ${h(projects.reduce((s, p) => s + (p.sold || 0), 0))} vendute`;
    const ms = projects.map(margin).filter((m) => m && m.eur != null);
    const mTot = ms.reduce((s, m) => s + m.eur, 0), losses = ms.filter((m) => m.cls === 'loss');
    $('s-margin').textContent = eur(mTot);
    $('s-margin').classList.toggle('t-r', mTot < 0);
    $('s-margin').classList.toggle('t-g', mTot >= 0);
    $('s-margin-s').textContent = losses.length ? `${losses.length} in perdita (${eur(losses.reduce((s, m) => s + m.eur, 0))})` : 'nessun progetto in perdita';
    document.querySelectorAll('#filters [data-c]').forEach((el) => { el.textContent = cnt[el.dataset.c]; });

    if (first) {
      document.querySelectorAll('main [data-a]').forEach((el, i) => delay(el, Math.min(i, 12) * 50));
      document.body.classList.add('anim');
      setTimeout(() => document.body.classList.remove('anim'), 1600);
    }
    renderRows();
    draw();
    first = false;
  }

  /* ---------- Elenco ---------- */
  function renderRows() {
    const list = projects.filter((p) => filter === 'all' || (filter === 'risk' ? isRisk(p) : filter === 'pkg' ? isPkg(p) : p.st[1] === filter));
    const rows = $('rows');
    rows.innerHTML = list.length ? list.map((p) => {
      const m = renewTxt(p), pc = pct(p);
      return `<tr>
        <td class="c-prio"><span class="prio${p.prio ? '' : ' no'}">${p.prio ? 'P' + esc(p.prio) : '—'}</span></td>
        <td class="c-name"><div class="name">${esc(p.client)}</div><div class="desc">${esc(p.desc)}</div><div class="meta">${[p.type, p.code, p.parent ? 'dentro ' + p.parent : ''].filter(Boolean).map(esc).join(' · ')}</div></td>
        <td class="c-ore num" data-l="Ore usate">${h(p.used)} <span class="x">di ${h(p.sold)} · ${Math.round(pc)}%</span>
          <div class="prog b-${band(p)}" role="progressbar" aria-label="Ore usate" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(Math.min(pc, 100))}"><i data-pct="${Math.min(pc, 100)}"></i></div>
          ${m.txt ? `<div class="mg ${m.cls}">${esc(m.txt)}</div>` : ''}</td>
        <td class="c-res r num" data-l="Residue / disp.">${h(p.left)} <span class="x">/ ${p.avail == null ? '–' : h(p.avail)}</span></td>
        <td class="c-imp r num" data-l="Importo">${eur(p.amount)}${p.type === 'Progetto' || p.amount == null ? '' : '<div class="x">non a consegna</div>'}</td>
        <td class="c-dl r num" data-l="Deadline">${fmt(p.dl)}<div class="x${p.days < 0 ? ' late-t' : ''}">${esc(daysTxt(p.days) || (isPkg(p) ? 'a consumo' : 'da inserire'))}</div></td>
        <td class="c-st"><span class="pill s-${esc(p.st[1])}">${esc(p.st[0])}</span></td></tr>`;
    }).join('') : `<tr><td colspan="7" class="mut">${projects.length ? 'Nessun progetto con questo stato.' : 'Nessun progetto aperto.'}</td></tr>`;
    // Larghezze via CSSOM: lo stile inline nell'HTML sarebbe bloccato dalla CSP
    rows.querySelectorAll('[data-pct]').forEach((el) => { el.style.width = el.dataset.pct + '%'; });
    const shown = list.filter((p) => p.type === 'Progetto').reduce((s, p) => s + (p.amount || 0), 0);
    $('tot').textContent = `Da sbloccare in questa vista: ${eur(shown)}`;
    if (!first) { rows.classList.remove('fade-in'); void rows.offsetWidth; rows.classList.add('fade-in'); }
  }

  /* ---------- Timeline ---------- */
  const svg = $('fig'), wrap = $('figwrap'), tip = $('tip');
  let tl = [];

  function draw() {
    if (!D) return;
    const dated = projects.filter((p) => p.dl).sort((a, b) => a.dl - b.dl);
    const pk = projects.filter(isPkg); // pacchetti ore senza deadline: solo consumo ore
    tl = dated.concat(pk);
    const W = svg.clientWidth || wrap.clientWidth, rowH = 42, barH = 12, top = 34;
    if (!tl.length) {
      svg.setAttribute('height', 120);
      svg.innerHTML = `<text x="${W / 2}" y="64" text-anchor="middle" class="tl-empty">Nessun progetto con deadline</text>`;
      return;
    }
    const narrow = W < 560, L = narrow ? 150 : 250, R = narrow ? 12 : 64;
    const Hd = dated.length ? top + dated.length * rowH + 12 : 0;
    const pTop = Hd + (dated.length ? 30 : 22) + 40; // sezione pacchetti sotto le barre datate
    const H = pk.length ? pTop + pk.length * rowH : Hd;
    svg.setAttribute('height', H);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    let g = '';
    const row = (p, i, y0, body) => {
      const y = y0 + (rowH - barH) / 2 - 4;
      g += `<g class="tl-row" data-i="${i}" tabindex="0" role="listitem" aria-label="${esc(p.client)}: ${esc(p.st[0])}, ${body.aria}">`;
      g += `<rect x="0" y="${y0 - 6}" width="${W}" height="${rowH - 2}" rx="6" class="tl-hit"/>`;
      g += `<text x="0" y="${y + 4}" class="tl-name">${esc(p.client)}</text>`;
      g += `<text x="0" y="${y + 21}" class="tl-sub ${body.cls}">${esc(body.txt)}</text>`;
      g += body.bars(y);
      g += '</g>';
    };

    if (dated.length) {
      const t0 = new Date(Math.min(today, ...dated.map((p) => p.start || today))); t0.setDate(t0.getDate() - 1);
      const t1 = new Date(Math.max(...dated.map((p) => p.dl))); t1.setDate(t1.getDate() + 2);
      const x = (d) => L + ((d - t0) / (t1 - t0)) * (W - L - R);
      const span = (t1 - t0) / 864e5, step = span > 60 ? 14 : span > 21 ? 7 : span > 10 ? 3 : 1;
      const xt = x(today);
      if (span <= 60) { // weekend ombreggiati solo se la scala li rende leggibili
        const dw = x(new Date(t0.getTime() + 864e5)) - x(t0);
        for (let d = new Date(t0); d <= t1; d.setDate(d.getDate() + 1)) if (d.getDay() % 6 === 0) g += `<rect x="${x(d)}" y="${top - 8}" width="${dw}" height="${Hd - top + 8}" class="tl-wk"/>`;
      }
      let last = -Infinity; // etichette date distanziate e lontane dalla scritta "oggi"
      for (let d = new Date(t0); d <= t1; d.setDate(d.getDate() + step)) {
        const X = x(d);
        g += `<line x1="${X}" x2="${X}" y1="${top - 8}" y2="${Hd}" class="tl-grid"/>`;
        if (X - last >= 64 && (X < xt - 80 || X > xt + 6) && X + 50 < W) { g += `<text x="${X + 4}" y="${top - 16}" class="tl-date">${esc(fmt(d))}</text>`; last = X; }
      }
      dated.forEach((p, i) => {
        const m = marginTxt(p, narrow);
        row(p, i, top + i * rowH, {
          txt: m.txt, cls: m.cls, aria: `deadline ${fmt(p.dl)}${m.txt ? ', ' + marginTxt(p).txt : ''}`,
          bars: (y) => {
            const xs = x(p.start || today), xe = x(p.dl), w = Math.max(4, xe - xs), k = p.sold ? Math.min(1, p.used / p.sold) : 0;
            let s = `<rect x="${xs}" y="${y}" width="${w}" height="${barH}" rx="6" class="tl-rest"/>`;
            if (k > 0) s += `<rect x="${xs}" y="${y}" width="${Math.max(3, w * k)}" height="${barH}" rx="6" class="tl-used ${band(p)}"/>`;
            s += `<line x1="${xe}" x2="${xe}" y1="${y - 5}" y2="${y + barH + 5}" class="tl-dl"/>`;
            if (!narrow) s += `<text x="${xe + 7}" y="${y + barH / 2 + 4}" class="tl-dl-txt">${esc(fmt(p.dl))}</text>`;
            return s;
          },
        });
      });
      g += `<line x1="${xt}" x2="${xt}" y1="${top - 8}" y2="${Hd}" class="tl-today pointer-events-none"/>`;
      g += `<text x="${xt - 5}" y="${top - 16}" text-anchor="end" class="tl-today-txt pointer-events-none">oggi</text>`;
    }

    if (pk.length) {
      if (dated.length) g += `<line x1="0" x2="${W}" y1="${Hd + 6}" y2="${Hd + 6}" class="tl-sep"/>`;
      g += `<text x="0" y="${pTop - 30}" class="tl-sec">Pacchetti ore a consumo · senza deadline</text>`;
      g += `<text x="0" y="${pTop - 13}" class="tl-date">Ore usate sul pacchetto · da rinnovare dal ${Math.round(RENEW * 100)}%</text>`;
      pk.forEach((p, j) => {
        const m = renewTxt(p, narrow);
        row(p, dated.length + j, pTop + j * rowH, {
          txt: m.txt, cls: m.cls, aria: `${h(p.used)} usate di ${h(p.sold)}${m.txt ? ', ' + renewTxt(p).txt : ''}`,
          bars: (y) => {
            const w = W - L - R, k = p.sold ? Math.min(1, p.used / p.sold) : 0;
            let s = `<rect x="${L}" y="${y}" width="${w}" height="${barH}" rx="6" class="tl-rest"/>`;
            if (k > 0) s += `<rect x="${L}" y="${y}" width="${Math.max(3, w * k)}" height="${barH}" rx="6" class="tl-used ${band(p)}"/>`;
            s += `<rect x="${L + w * RENEW - 1}" y="${y}" width="2" height="${barH}" class="tl-renew"/>`; // scanalatura soglia rinnovo
            if (!narrow) s += `<text x="${L + w + 7}" y="${y + barH / 2 + 4}" class="tl-dl-txt">${Math.round(pct(p))}%</text>`;
            return s;
          },
        });
      });
    }
    svg.setAttribute('role', 'list');
    svg.innerHTML = g;
    svg.querySelectorAll('.tl-row').forEach((el, i) => el.querySelectorAll('.tl-used,.tl-rest').forEach((b) => delay(b, 200 + i * 50)));
  }

  function showTip(el, cx, cy) {
    const p = tl[+el.dataset.i];
    if (!p) return;
    const m = renewTxt(p);
    tip.innerHTML = `<p class="name">${esc(p.client)}</p><p class="mut">${esc(p.desc)}</p>
      <p class="mt-1.5"><span class="pill s-${esc(p.st[1])}">${esc(p.st[0])}</span></p>
      <dl class="num"><dt>Ore usate</dt><dd>${h(p.used)} di ${h(p.sold)} (${Math.round(pct(p))}%)</dd>
      <dt>Residue</dt><dd>${h(p.left)} · disp. ${p.avail == null ? '–' : h(p.avail)}</dd>
      <dt>Importo</dt><dd>${eur(p.amount)}</dd>
      ${m.txt ? `<dt>${isRenew(p) ? 'Rinnovo' : 'Margine'}</dt><dd class="mg ${m.cls}">${esc(m.txt)}</dd>` : ''}
      <dt>Deadline</dt><dd>${p.dl ? `${fmt(p.dl)} · ${esc(daysTxt(p.days))}` : isPkg(p) ? 'nessuna, a consumo' : 'da inserire'}</dd></dl>`;
    tip.hidden = false;
    const r = wrap.getBoundingClientRect(), tw = tip.offsetWidth;
    let left = cx - r.left + 14;
    if (left + tw > r.width) left = Math.max(0, cx - r.left - tw - 14);
    tip.style.left = left + 'px';
    tip.style.top = cy - r.top + 14 + 'px';
  }
  const hideTip = () => { tip.hidden = true; };

  svg.addEventListener('pointermove', (e) => {
    const el = e.target.closest('.tl-row');
    el ? showTip(el, e.clientX, e.clientY) : hideTip();
  });
  svg.addEventListener('pointerleave', hideTip);
  svg.addEventListener('focusin', (e) => {
    const el = e.target.closest('.tl-row');
    if (!el) return;
    const b = el.getBoundingClientRect();
    showTip(el, b.left + b.width / 2, b.top + b.height / 2);
  });
  svg.addEventListener('focusout', hideTip);

  /* ---------- Eventi ---------- */
  $('filters').addEventListener('click', (e) => {
    const b = e.target.closest('[data-f]');
    if (!b) return;
    filter = b.dataset.f;
    $('filters').querySelectorAll('[data-f]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    renderRows();
  });
  $('reload').addEventListener('click', load);
  new ResizeObserver(() => draw()).observe(wrap);
  setInterval(() => { if (!document.hidden) load(); }, REFRESH_MS);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) load(); });

  load();
})();
