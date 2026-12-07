# Gestionale

Gestionale in casa di Juri: clienti, contenitori (pacchetti ore, progetti, abbonamenti, interventi) e ore.
La documentazione di progetto vive nel vault `juripaiusco/gestionale-vault`.

## Stack

Struttura ripresa da FaPer3: Laravel 13 (PHP 8.5), Fortify per l'autenticazione, Inertia + Vue 3, Vite, Tailwind 4.

## Avvio in locale

```bash
composer install
cp .env.example .env && php artisan key:generate
php artisan migrate --seed   # utente di prova: admin@example.com / password
npm install && npm run dev
php artisan serve
```

Senza utenti nel database, `/register` crea il primo amministratore; dopo, la registrazione è chiusa.

## Moduli

| Modulo | Rotta | Contenuto |
|---|---|---|
| Dashboard | `/dashboard` | contatori e contenitori aperti con ore usate |
| Clienti | `/clienti` | anagrafica, codice cliente usato nei codici contenitore |
| Contenitori | `/contenitori` | `PKG`, `PRJ`, `ABB`, `INV`, `INT`, `MKT`; ore vendute, stato, date, padre |
| Ore | `/ore` | registrazioni ore per contenitore |

Ogni lista usa il componente `ResourceList` (ricerca, ordinamento, paginazione, eliminazione con conferma);
le voci di menu stanno in `resources/js/lib/nav.js`.

## Test

```bash
php artisan test
```
