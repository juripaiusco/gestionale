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
- **Plancia (`plancia/`)**: quando si lavora sul layout (pagine o mockup) e manca un elemento o una variante riutilizzabile, crearla prima in `plancia/` (CSS, regole di risveglio/accessibilità e esempio in `plancia/docs/index.html`) e usarla da lì, così resta sempre un riferimento unico e codice riutilizzabile senza stili locali paralleli.
- Ogni modulo ha il suo test Feature Pest in `tests/Feature/<Modulo>Test.php`; ogni modifica di comportamento arriva con test.
- Messaggi di validazione e testi in italiano (`lang/it`).

## Git

- Branch di lavoro `dev/<argomento>`; `main` stabile.
- Niente commit di `.env`, `storage/`, `vendor/`, `node_modules/`.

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
