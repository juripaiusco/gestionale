# Gestionale — istruzioni tecniche

Gestionale per clienti, contenitori (pacchetti ore, progetti, abbonamenti, interventi, marketing) e registrazione ore.

## Struttura repo

- `laravel/` — applicazione: tutti i comandi vanno lanciati da qui.
- `python/` — riservata a servizi futuri (vuota).

## Stack

Laravel 13 · **PHP 8.5** (`"php": "^8.5"`) · Fortify (auth, 2FA, passkeys) · Inertia 3 + Vue 3 · Vite 8 · Tailwind 4 · Pest 4 · Pint · MariaDB 10.5, SQLite in-memory nei test.

### Vincolo PHP 8.5

Se l'ambiente ha PHP < 8.5, **non** dichiarare test passati e non usare `composer install --ignore-platform-reqs` come prova di correttezza. Scrivi esplicitamente nel resoconto/PR: «non testato: PHP X.Y, serve verifica con PHP 8.5», elencando i comandi da eseguire.

## Comandi (da `laravel/`)

```bash
composer install
cp .env.example .env && php artisan key:generate   # .env.example è pensato per la produzione: adattare
php artisan migrate --seed                         # utente di prova admin@example.com / 12345
php artisan test                                   # tutta la suite (SQLite in memoria)
php artisan test --filter=ClientiTest              # un file/test
vendor/bin/pint --dirty                            # formattazione dei file toccati
npm install && npm run dev                         # Vite
```

`storage/` è versionata solo come scheletro (un `.gitignore` per cartella, standard Laravel): il contenuto runtime (log, cache, sessioni, view compilate, file caricati) resta fuori da git. Se aggiungi una sottocartella a `storage/`, mettici il suo `.gitignore` (`*` + `!.gitignore`).

## Dominio e convenzioni

- Nomi di dominio, tabelle, rotte e UI **in italiano**: `Cliente`/`clienti`, `Contenitore`/`contenitori`, `RegistrazioneOre`/`registrazioni_ore`.
- Tipi contenitore: `PKG`, `PRJ`, `ABB`, `INV`, `INT`, `MKT`; il codice contenitore usa il `codice` cliente (maiuscolo, alfanumerico, unico).
- Rotte CRUD esplicite in `routes/web.php` con slug italiani: `/clienti`, `/clienti/crea`, `/clienti/{cliente}/modifica`; nomi `clienti`, `clienti.create`, `clienti.store`, ….
- Controller: validazione in un metodo privato `validated()`, colonne ordinabili in whitelist (`SORTABLE`), eliminazione bloccata se esistono figli (errore sessione `delete`).
- Frontend: pagine in `resources/js/Pages/<Modulo>/{Index,Form}.vue`; liste con `Components/ResourceList.vue`, form con `Components/ResourceForm.vue`, componenti UI in `Components/UI/`; voci di menu in `resources/js/lib/nav.js`.
- **Montagna (`montagna/`)**: quando si lavora sul layout (pagine o mockup) e manca un elemento o una variante riutilizzabile, crearla prima in `montagna/` (CSS, regole di risveglio/accessibilità e esempio in `montagna/docs/index.html`) e usarla da lì, così resta sempre un riferimento unico e codice riutilizzabile senza stili locali paralleli.
- **Titoli e marchio**: mai testo inciso o in rilievo. Il marchio è `UiMarchio` (cima innevata, DINish in inchiostro pieno, senza versione: quella sta solo nel footer); il titolo di pagina è il percorso (`UiBreadcrumb title`, es. «Clienti / Rossi srl») e usa `.ui-page-title` (IBM Plex Sans), quindi un carattere diverso dal marchio. `.ui-engraved` resta in Montagna ma il gestionale non la usa.
- **Bilanciamento Minimale / EVA**: partire sempre dal design minimale come base calma e introdurre lo stile EVA (`data-ui-style="eva"`, `.ui-card-l1/l2/l3`, `.ui-sec-head-eva`) solo dove serve accompagnare visivamente l'occhio verso priorità, azioni o separazioni di zona — rendere tutto EVA appiattisce tutto sullo stesso piano. I form del gestionale sono minimali: card piatte `.ui-card-surface` e campi incassati, senza `data-ui-style` (vedi `montagna/README.md` › «Come bilanciare Minimale ed EVA»).
- **Suggerimenti nei form**: il browser non propone valori già scritti. `ResourceForm` ha `autocomplete="off"` e vale per tutti i suoi campi; se servono suggerimenti li offre il gestionale (es. `UiCombobox`, codice proposto nei contenitori). Fanno eccezione le schermate di accesso, dove `autocomplete` serve ai gestori di password.
- Ogni modulo ha il suo test Feature Pest in `tests/Feature/<Modulo>Test.php`; ogni modifica di comportamento arriva con test.
- Messaggi di validazione e testi in italiano (`lang/it`).
- **Versione app**: scriverla sempre `V.0.1.0` (V maiuscola, punto, poi i numeri: es. `V.{{ appVersion }}`), mai `v0.1.0` né `// v0.1.0`.

## Git

- Branch di lavoro `dev/<argomento>`; `main` stabile.
- Niente commit di `.env`, `storage/`, `vendor/`, `node_modules/`.

## README

`README.md` in radice è la documentazione pubblica del progetto; `laravel/README.md` rimanda solo a quello. Descrive lo **stato attuale**, non la cronologia (niente changelog).

Va aggiornato **nello stesso commit** della modifica quando cambia:
- un modulo o una rotta principale (tabella «Moduli», voce in `nav.js`);
- un comando artisan o una pianificazione in `routes/console.php` («Attività pianificate»);
- una variabile `GESTIONALE_*` o un requisito di produzione (cron, mail, servizi esterni);
- stack o requisiti (versione major/minor di PHP, Laravel, Node, DB, pacchetti di primo livello);
- i comandi di avvio, test o CI;
- una cartella di primo livello della repo.

Non va toccato per bugfix, stile, test o modifiche interne che non cambiano nessuna di queste voci.

Montagna ha il suo `montagna/README.md`: le modifiche a Montagna si documentano lì (sezione «Versioni»); il README in radice cambia solo se cambia il ruolo della cartella.

Non ci vanno: istruzioni per agenti (stanno in `CLAUDE.md`/`AGENTS.md`), note interne o strumenti di lavoro, configurazione dell'ambiente locale (container, porte, credenziali reali), dati o nomi di clienti reali.

In una PR che cambia una delle voci sopra senza toccare il README, segnalarlo nella descrizione.

## Guidelines Laravel Boost

Generate da `php artisan boost:install`. File generati e versionati: `laravel/AGENTS.md`, `laravel/boost.json`, `laravel/.mcp.json`, `laravel/opencode.json` e le cartelle `laravel/.claude/skills/`, `laravel/.agents/`, `laravel/.junie/` (tranne `.junie/mcp/`, ignorata: contiene percorsi assoluti locali). **Non modificarli a mano.**

### Regola: `boost:update` a ogni release importante

`composer update`, `composer require` e `composer remove` lo eseguono in automatico (`post-update-cmd` in `composer.json`). Va lanciato **a mano**, da `laravel/`, solo quando cambiano pacchetti npm senza passare da Composer:

```bash
php artisan boost:update --no-discover
```

Release importante = cambio di versione **major o minor** di almeno uno tra: `laravel/framework`, `laravel/boost`, `laravel/fortify`, `laravel/mcp`, `inertiajs/inertia-laravel`, `pestphp/pest`, `phpunit/phpunit`, `laravel/pint`, oppure `@inertiajs/vue3`, `vue`, `tailwindcss`, `vite` in `package.json`. Vale anche quando si aggiunge o rimuove un pacchetto di primo livello (`require`/`require-dev`).

Poi:
1. controlla il diff dei file generati (guidelines/skills nuovi o rimossi);
2. esegui `php artisan test`;
3. committa i file generati **nello stesso commit** dell'aggiornamento di `composer.lock`/`package-lock.json`.

Se l'aggiornamento propone guidelines o skill nuove (nuovi pacchetti), usa `php artisan boost:update` senza `--no-discover` e chiedi all'utente quali attivare.

@laravel/AGENTS.md
