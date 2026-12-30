/* Modulo, stati e comandi di prova, uguali nei tre ingressi minimali. Stagione, tema e accensione sono di montagna.js. */
(() => {
  const q = (s, r = document) => r.querySelector(s), scena = q('.scena'), PRONTO = scena.dataset.pronto || '';
  q('[data-modulo]').innerHTML = `
    <form class="modulo" novalidate>
      <div class="ui-field"><label class="ui-form-label" for="email">Email</label><input class="ui-input" id="email" type="email" autocomplete="username webauthn" placeholder="nome@dominio.it" required></div>
      <div class="ui-field"><label class="ui-form-label" for="password">Password</label><span class="ui-input-group"><input class="ui-input" id="password" type="password" autocomplete="current-password" required><span class="ui-input-group-text">
        <button type="button" class="occhio" aria-label="Mostra password" aria-pressed="false"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M1.5 8s2.4-4.5 6.5-4.5S14.5 8 14.5 8 12.1 12.5 8 12.5 1.5 8 1.5 8Z"/><circle cx="8" cy="8" r="2"/></svg></button></span></span></div>
      <label class="ui-check"><input type="checkbox" checked><span class="ui-check-box"></span>Ricordami</label>
      <div class="azioni"><button class="ui-btn ui-btn-primary ui-btn-lg" type="submit">Accedi</button><button class="ui-btn ui-btn-soft ui-btn-lg" type="button" data-passkey hidden>Passkey</button></div>
      <a class="altro" href="#">Password dimenticata?</a>
    </form>`;
  const f = q('.modulo'), accedi = q('[type="submit"]', f), pass = q('#password');

  const ora = () => { const o = q('[data-ora]'); if (o) o.textContent = new Date().toLocaleString('it-IT', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); };
  ora(); setInterval(ora, 5000);

  function stato(testo, errore = false) {
    q('[data-stato]').textContent = testo;
    scena.classList.toggle('is-errore', errore);
    q('.ui-screen')?.classList.toggle('is-alert', errore);
    f.querySelectorAll('.ui-input').forEach((i) => i.setAttribute('aria-invalid', errore));
    q('.ui-input-group', f).classList.toggle('is-invalid', errore);
    q('[data-prova="errore"]').setAttribute('aria-pressed', errore);
  }
  const errore = () => { stato('Email o password non corrette', true); };
  const chiudi = () => { scena.classList.remove('is-aperto'); accedi.disabled = false; stato(PRONTO); };
  f.addEventListener('submit', (e) => {
    e.preventDefault(); accedi.disabled = true; stato('Verifica in corso');
    setTimeout(() => { stato('Accesso consentito'); scena.classList.add('is-aperto'); setTimeout(() => q('.dopo button').focus({ preventScroll: true }), 700); }, 350);
  });
  f.addEventListener('input', () => { if (scena.classList.contains('is-errore')) stato(PRONTO); });
  q('.occhio').onclick = (e) => { const v = pass.type === 'password'; pass.type = v ? 'text' : 'password'; e.currentTarget.setAttribute('aria-pressed', v); e.currentTarget.setAttribute('aria-label', v ? 'Nascondi password' : 'Mostra password'); };
  q('.altro').onclick = (e) => e.preventDefault();

  scena.insertAdjacentHTML('beforeend', '<div class="dopo"><p>Qui si apre la dashboard</p><button class="ui-btn ui-btn-soft" type="button">Richiudi</button></div>');
  q('.dopo button').onclick = () => { chiudi(); q('#email').focus({ preventScroll: true }); };

  const pagine = [['9_lastra', 'Lastra'], ['10_nicchia', 'Nicchia'], ['11_feritoia', 'Feritoia']];
  document.body.insertAdjacentHTML('beforeend', `<nav class="prova" aria-label="Comandi del mockup">${['inverno', 'primavera', 'estate', 'autunno'].map((s) => `<button data-ui-stagione-set="${s}">${s[0].toUpperCase() + s.slice(1)}</button>`).join('')}<i></i><button data-ui-theme-toggle>Notte</button><button data-prova="errore" aria-pressed="false">Errore</button><button data-prova="passkey" aria-pressed="false">Passkey</button><button data-prova="apri">Apri</button><i></i>${pagine.map(([h, t]) => `<a href="${h}.html"${location.pathname.endsWith(`/${h}.html`) ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`);
  q('[data-prova="errore"]').onclick = () => (scena.classList.contains('is-errore') ? stato(PRONTO) : errore());
  q('[data-prova="passkey"]').onclick = (e) => { const p = q('[data-passkey]'); p.hidden = !p.hidden; e.currentTarget.setAttribute('aria-pressed', !p.hidden); };
  q('[data-prova="apri"]').onclick = () => (scena.classList.contains('is-aperto') ? chiudi() : f.requestSubmit());
  stato(PRONTO);
})();
