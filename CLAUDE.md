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
php artisan migrate --seed                         # utente di prova admin@example.com / password
php artisan test                                   # tutta la suite (SQLite in memoria)
php artisan test --filter=ClientiTest              # un file/test
vendor/bin/pint --dirty                            # formattazione dei file toccati
npm install && npm run dev                         # Vite
```

`storage/` è ignorata per intero da `.gitignore`: su un clone fresco va creata, altrimenti i test falliscono con «Please provide a valid cache path»:

```bash
mkdir -p storage/app/public storage/framework/{cache/data,sessions,testing,views} storage/logs
```

## Dominio e convenzioni

- Nomi di dominio, tabelle, rotte e UI **in italiano**: `Cliente`/`clienti`, `Contenitore`/`contenitori`, `RegistrazioneOre`/`registrazioni_ore`.
- Tipi contenitore: `PKG`, `PRJ`, `ABB`, `INV`, `INT`, `MKT`; il codice contenitore usa il `codice` cliente (maiuscolo, alfanumerico, unico).
- Rotte CRUD esplicite in `routes/web.php` con slug italiani: `/clienti`, `/clienti/crea`, `/clienti/{cliente}/modifica`; nomi `clienti`, `clienti.create`, `clienti.store`, ….
- Controller: validazione in un metodo privato `validated()`, colonne ordinabili in whitelist (`SORTABLE`), eliminazione bloccata se esistono figli (errore sessione `delete`).
- Frontend: pagine in `resources/js/Pages/<Modulo>/{Index,Form}.vue`; liste con `Components/ResourceList.vue`, form con `Components/ResourceForm.vue`, componenti UI in `Components/UI/`; voci di menu in `resources/js/lib/nav.js`.
- Ogni modulo ha il suo test Feature Pest in `tests/Feature/<Modulo>Test.php`; ogni modifica di comportamento arriva con test.
- Messaggi di validazione e testi in italiano (`lang/it`).

## Git

- Branch di lavoro `dev/<argomento>`; `main` stabile.
- Niente commit di `.env`, `storage/`, `vendor/`, `node_modules/`.

## Guidelines Laravel Boost

Generate da `php artisan boost:install` (aggiornare con `php artisan boost:update`, non a mano):

@laravel/AGENTS.md
