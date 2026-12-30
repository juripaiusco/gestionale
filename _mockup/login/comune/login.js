/* Modulo, montagna e comandi di prova, uguali nei tre ingressi. */
(() => {
  const q = (s, r = document) => r.querySelector(s), H = document.documentElement, ing = q('.ingresso');
  q('[data-modulo]').innerHTML = `
    <form class="modulo" novalidate>
      <h1>Gestionale</h1>
      ${ing.dataset.visore === undefined ? '<div class="stato" role="status"><span class="ui-led is-ok is-on" aria-hidden="true"></span><span data-stato>Pronto</span></div>' : ''}
      <div class="campo"><label class="nome" for="email">Email</label><input class="ui-input" id="email" type="email" autocomplete="username webauthn" placeholder="nome@dominio.it"></div>
      <div class="campo pw"><label class="nome" for="password">Password</label><input class="ui-input" id="password" type="password" autocomplete="current-password">
        <button type="button" class="occhio" aria-label="Mostra password" aria-pressed="false"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M1.5 8s2.4-4.5 6.5-4.5S14.5 8 14.5 8 12.1 12.5 8 12.5 1.5 8 1.5 8Z"/><circle cx="8" cy="8" r="2"/></svg></button></div>
      <label class="ricorda"><input type="checkbox" checked> Ricordami</label>
      <div class="azioni"><button class="ui-btn ui-btn-primary" type="submit">Accedi</button><button class="ui-btn" type="button">Passkey</button></div>
      <a class="altro" href="#">Password dimenticata?</a>
    </form>`;

  /* catene di montagne con i colori della stagione */
  const cielo = q('.cielo');
  if (cielo) {
    const catena = (n, base, alto, seme) => { let d = 'M0,620', x = 0; for (let i = 0; i <= n; i++) { x = i * 9600 / n; const r = Math.abs(Math.sin(i * 12.9 + seme) * 43758.5) % 1; d += `L${x.toFixed(0)},${(base - alto * (i % 2 ? .55 + .45 * r : .25 * r)).toFixed(0)}`; } return d + 'L9600,620Z'; };
    cielo.innerHTML = `<svg viewBox="0 0 9600 620" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="${catena(30, 330, 190, 3)}" fill="var(--ui-roccia-lontana)"/><path d="${catena(42, 400, 170, 8)}" fill="var(--ui-roccia)"/><g transform="translate(4300 0)"><path d="M900,620L1105,250L1135,268L1290,60L1392,178L1420,165L1660,470L1760,620Z" fill="var(--ui-roccia-scura)"/><path d="M1290,60L1192,192L1222,182L1246,214L1282,176L1318,222L1346,180L1392,178Z" fill="var(--ui-neve)"/></g></svg>`;
  }
  const visore = q('[data-visore]');
  const ora = () => { const o = q('[data-ora]'); if (o) o.textContent = new Date().toLocaleString('it-IT', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); };
  ora(); setInterval(ora, 5000);

  const f = q('form.modulo');
  function stato(tipo, testo) {
    const l = q('.ui-led'); if (l) l.className = `ui-led is-on is-${tipo}`;
    q('[data-stato]').textContent = testo; ing.classList.toggle('is-errore', tipo === 'danger');
    f.querySelectorAll('.ui-input').forEach((i) => i.setAttribute('aria-invalid', tipo === 'danger'));
    q('[data-prova-errore]').setAttribute('aria-pressed', tipo === 'danger');
  }
  const errore = () => stato('danger', 'Email o password non corrette');
  const chiudi = () => { ing.classList.remove('is-aperto'); q('.azioni .ui-btn-primary').disabled = false; stato('ok', 'Pronto'); };
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    q('.azioni .ui-btn-primary').disabled = true; stato('signal', 'Verifica in corso');
    setTimeout(() => { stato('ok', 'Accesso consentito'); ing.classList.add('is-aperto'); setTimeout(() => q('.dopo button').focus({ preventScroll: true }), 700); }, 350);
  });
  f.addEventListener('input', () => { if (ing.classList.contains('is-errore')) stato('ok', 'Pronto'); });
  q('.occhio').onclick = (e) => { const i = q('#password'), v = i.type === 'password'; i.type = v ? 'text' : 'password'; e.currentTarget.setAttribute('aria-pressed', v); e.currentTarget.setAttribute('aria-label', v ? 'Nascondi password' : 'Mostra password'); };
  q('.altro').onclick = (e) => e.preventDefault();

  ing.insertAdjacentHTML('beforeend', '<div class="dopo"><p>Qui si apre la dashboard</p><button class="ui-btn" type="button">Richiudi la porta</button></div>');
  q('.dopo button').onclick = () => { chiudi(); q('#email').focus({ preventScroll: true }); };

  document.body.insertAdjacentHTML('beforeend', `<nav class="prova" aria-label="Comandi del mockup"><span class="ui-badge ui-badge-primary">Scartato</span><i></i>${['inverno', 'primavera', 'estate', 'autunno'].map((s) => `<button data-s="${s}">${s[0].toUpperCase() + s.slice(1)}</button>`).join('')}<i></i><button data-prova-notte>Notte</button><button data-prova-errore>Errore</button><button data-prova-apri>Apri</button><i></i>${[['6_portale', 'Portale'], ['7_galleria', 'Galleria'], ['8_soglia', 'Soglia']].map(([h, t]) => `<a href="${h}.html"${location.pathname.endsWith(h + '.html') ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`);
  const segna = () => { document.querySelectorAll('[data-s]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.s === H.dataset.uiStagione)); q('[data-prova-notte]').setAttribute('aria-pressed', H.dataset.uiTheme === 'dark'); };
  document.querySelectorAll('[data-s]').forEach((b) => { b.onclick = () => { H.dataset.uiStagione = b.dataset.s; segna(); }; });
  q('[data-prova-notte]').onclick = () => { H.dataset.uiTheme = H.dataset.uiTheme === 'dark' ? 'light' : 'dark'; segna(); };
  q('[data-prova-errore]').onclick = () => (ing.classList.contains('is-errore') ? stato('ok', 'Pronto') : errore());
  q('[data-prova-apri]').onclick = () => (ing.classList.contains('is-aperto') ? chiudi() : f.requestSubmit());
  stato('ok', 'Pronto'); segna();
})();
