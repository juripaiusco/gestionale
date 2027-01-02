# Gestionale

Gestionale per uno studio: clienti, contenitori di lavoro (pacchetti ore, progetti, abbonamenti, interventi, marketing), registrazione ore, preventivi, fatture, spese, scadenze con rinnovo automatico e servizi.

## Struttura

| Cartella | Contenuto |
|---|---|
| [`laravel/`](laravel/) | applicazione: tutti i comandi si lanciano da qui |
| [`montagna/`](montagna/) | Montagna, framework UI (CSS, JS e componenti Vue) usato dal gestionale: vedi [`montagna/README.md`](montagna/README.md) |
| [`_mockup/`](_mockup/) | prototipi HTML statici delle pagine |
| `python/` | riservata a servizi futuri (vuota, non ancora versionata) |
| [`.github/workflows/`](.github/workflows/) | CI: stile e test a ogni PR e push su `main` |

## Stack e requisiti

- PHP **8.5** (`"php": "^8.5"`), Composer 2
- Laravel 13, Fortify (login, 2FA, passkey), Inertia 3 + Vue 3, Ziggy
- Node 22, Vite 8, Tailwind 4, Apache ECharts
- MariaDB 10.5 (SQLite in memoria nei test)
- Pest 4, Pint

## Avvio in locale

Da `laravel/`:

```bash
composer install
cp .env.example .env && php artisan key:generate
php artisan migrate --seed   # dati di prova e utente admin@example.com / 12345
npm install
composer run dev             # server, coda, log e Vite insieme
```

`.env.example` è pensato per la produzione: in locale cambiare almeno `APP_ENV`, `APP_DEBUG`, `APP_URL`, `LOG_LEVEL`, `MAIL_MAILER=log` e i dati `DB_*`.

Senza utenti nel database, `/register` crea il primo amministratore; dopo, la registrazione è chiusa.

## Moduli

| Modulo | Rotta | Contenuto |
|---|---|---|
| Dashboard | `/dashboard` | progetti aperti (prossima consegna, importi da sbloccare, orizzonte di incassi e uscite, pacchetti a consumo, riepilogo, elenco filtrabile), fatture da incassare, scadenze, preventivi e tasse in arrivo |
| Clienti | `/clienti` | anagrafica, ore usate e vendute, venduto e tariffa oraria effettiva; il `codice` cliente compone i codici contenitore |
| Contenitori | `/contenitori` | `PKG`, `PRJ`, `ABB`, `INV`, `INT`, `MKT`: ore vendute, stato, date, note, contenitore padre (un solo livello: le ore dei figli contano anche sul padre) |
| Ore | `/ore` | registrazioni ore per contenitore |
| Preventivi | `/preventivi` | preventivi ai clienti |
| Fatture | `/fatture` | fatture emesse |
| Spese | `/spese` | spese per categoria |
| Scadenze | `/scadenze` | scadenze ricorrenti: rinnovo manuale o automatico, avvisi, link di pagamento |
| Servizi | `/servizi` | catalogo servizi |
| Pagamento | `/pagamento/{token}` | pagina pubblica, senza login, dove il cliente sceglie come pagare un rinnovo |

Le liste usano `resources/js/Components/ResourceList.vue` (ricerca, ordinamento, paginazione, eliminazione con conferma); le voci di menu stanno in `resources/js/lib/nav.js`.

## Importare il registro di lavoro

```bash
php artisan registro:importa --simula   # mostra il risultato senza salvare
php artisan registro:importa
```

Legge `Clienti.csv`, `Contenitori.csv` e `Ore.csv`, esportati dalle schede del registro, da `laravel/storage/app/private/registro/` (esclusa da git) o dalla cartella indicata come argomento. Si può rilanciare: aggiorna i dati già importati, non cancella nulla ed elenca le righe da correggere.

## Attività pianificate

Definite in `laravel/routes/console.php`:

| Comando | Quando | Cosa fa |
|---|---|---|
| `scadenze:autorinnova` | ogni giorno alle 07:00 | rinnova le scadenze automatiche e crea la fattura in bozza |
| `scadenze:avvisi` | ogni giorno alle 08:00 | invia i promemoria delle scadenze |

## Produzione

- Cron ogni minuto: `php artisan schedule:run`.
- SMTP reale (`MAIL_*`).
- Variabili del gestionale in `.env` (lette da `config/gestionale.php`):

  | Variabile | Uso |
  |---|---|
  | `GESTIONALE_IVA` | aliquota IVA proposta |
  | `GESTIONALE_EMAIL_NOTIFICHE` | destinatario delle notifiche interne |
  | `GESTIONALE_BONIFICO_INTESTATARIO`, `GESTIONALE_BONIFICO_IBAN` | dati del bonifico mostrati nel link di pagamento |

- Versione dell'app in `laravel/.env.app-version` (`APP_VERSION`, `APP_CHANGELOG_URL`).

## Test e stile

Da `laravel/`:

```bash
php artisan test          # tutta la suite
vendor/bin/pint           # formattazione
```

La CI ([`tests.yml`](.github/workflows/tests.yml)) esegue `pint --test`, la build Vite e `php artisan test` con PHP 8.5.

## Aggiornare questo README

Il README descrive lo stato attuale del progetto e si aggiorna nello stesso commit della modifica che lo rende inesatto. Le regole complete sono in [`CLAUDE.md`](CLAUDE.md#readme).

## Licenza

[MIT](laravel/LICENSE)
