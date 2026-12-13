# Plancia

Libreria di componenti in stile da plancia di comando (retrofuturismo anni 70-80): superfici grigio perla, rilievi neumorfici morbidi, Figtree leggero con tracking stretto, accenti quasi neri. È organizzata come Bootstrap 5: stessi componenti e stessi nomi semantici (`primary`, `success`, `danger`…), con il prefisso `ui-` per convivere con Tailwind nel gestionale.

CSS e JS puri, nessuna dipendenza e nessuna build: si usa nel gestionale (Laravel + Vite) come in qualsiasi altro progetto.

## Struttura

```
plancia/
├─ css/
│  ├─ plancia.css        punto d'ingresso: importa tutto dentro il layer CSS `ui`
│  ├─ tokens.css              variabili: colori chiaro/scuro, luce/ombra, tipografia, raggi, spazi, densità
│  ├─ base.css                reboot dentro .ui-root, titoli, testo, etichette, numeri
│  ├─ layout.css              container, griglia 12 colonne, bento, stack, testata di sezione
│  ├─ utilities.css           utility minime + reveal / wordfill / reduced motion / forced-colors
│  └─ components/
│     ├─ buttons.css          bottoni, gruppi, icona, chiusura, caricamento
│     ├─ surfaces.css         rilievo, incasso, dish, orb, card, pannello pillola, list group, acqua
│     ├─ forms.css            campi, select, gruppi, checkbox, radio, switch, range, file, segmented
│     ├─ pickers.css          combobox e datepicker (pannello, lista opzioni, calendario)
│     ├─ feedback.css         badge, chip, alert, toast, progress, anello, spinner, skeleton, tooltip, popover, empty
│     ├─ navigation.css       brand, topbar, status, menu, sidebar, tabs, breadcrumb, pagination, stepper, dropdown
│     ├─ data.css             tabelle, righe statistiche, KPI, quadrante, avatar, timeline, accordion, barre, tessere
│     └─ overlays.css         backdrop, modal, offcanvas
├─ js/
│  ├─ plancia.js         comportamenti con attributi data-ui-* (dropdown, modal, tab, toast, combobox, date, conteggi…)
│  └─ effects.js              opzionale: superfici d'acqua in WebGL2 (data-ui-water)
├─ vue/
│  ├─ index.js                export di tutti i componenti + plugin app.use(Plancia)
│  └─ components/             55 componenti Vue 3 (<script setup>), più useToast, useField, useMotion, vReveal
└─ docs/index.html            documentazione con tutti i componenti, esempi e codice
```

Apri `docs/index.html` nel browser per vedere tutto: ogni esempio ha il suo "Mostra codice" (HTML e Vue, con "Copia"), l'indice si filtra con la ricerca e dalla barra laterale si cambiano tema e densità.

**Browser**: il tema usa `light-dark()`, quindi servono Chrome/Edge 123, Safari 17.5 o Firefox 120 (2024 in poi).

## Uso

```html
<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@300..900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="plancia/css/plancia.css">

<body class="ui-root">
  <button class="ui-btn ui-btn-primary">Salva</button>
  <script src="plancia/js/plancia.js"></script>
  <script src="plancia/js/effects.js"></script> <!-- solo se usi data-ui-water -->
</body>
```

`.ui-root` attiva il reboot e la tipografia solo dove serve: si può mettere su `<body>` o su un singolo contenitore, così il resto dell'app non cambia.

### Layer

Tutto il framework vive nel layer CSS `ui` (sottolayer `ui.tokens`, `ui.base`, `ui.layout`, `ui.components`, `ui.utilities`). Le utility battono i componenti senza `!important` e qualsiasi CSS scritto fuori dai layer batte il framework: per personalizzare basta scrivere le regole normalmente.

### Nel gestionale (Vite + Tailwind 4)

La cartella è alla radice del repo, fuori da `laravel/`. In `resources/css/app.css`, **prima di ogni altro import**:

```css
@layer theme, base, ui, components, utilities;
@import '../../../plancia/css/plancia.css';
@import 'tailwindcss';
```

La prima riga fissa l'ordine dei layer: il preflight di Tailwind (`base`) sta sotto il framework, le utility di Tailwind sopra. Così `class="ui-btn ui-btn-primary mt-4"` funziona come ci si aspetta, senza `!important`.

e in `resources/js/app.js`:

```js
import '../../../plancia/js/plancia.js';
```

Dopo aver montato HTML dinamico (in Vue: `onMounted`) chiama `Plancia.init(el)` per tab, tooltip, dropdown, drop zone, combobox, date, conteggi e reveal. Modal, offcanvas, accordion e toast funzionano per delega e non hanno bisogno di init; i dropdown aprono anche senza, ma i ruoli ARIA arrivano con `init`. Se Vite rifiuta il percorso fuori dalla root, aggiungi `server.fs.allow: ['..']` in `vite.config.js`.

## Componenti Vue

Stessi componenti, pronti per Vue 3 (nessuna dipendenza oltre a `vue`; Inertia è opzionale). Richiedono comunque il CSS del framework; `plancia.js` non serve.

```js
// resources/js/app.js
import Plancia from '../../../plancia/vue/index.js';
createApp({ render: () => h(App, props) }).use(plugin).use(Plancia).mount(el);
```

oppure import puntuale: `import { UiButton, UiTable } from '…/plancia/vue';`

```vue
<UiField label="Ragione sociale" :error="form.errors.ragione_sociale">
    <UiInput v-model="form.ragione_sociale" />
</UiField>

<UiTable :columns="colonne" :rows="clienti.data" v-model:sort="ordine">
    <template #cell-stato="{ value }"><UiBadge variant="success" dot>{{ value }}</UiBadge></template>
</UiTable>

<UiModal v-model="conferma" title="Chiudere il pacchetto?">
    Le ore rimaste restano come credito.
    <template #foot="{ close }">
        <UiButton variant="ghost" @click="close">Annulla</UiButton>
        <UiButton @click="chiudi">Chiudi pacchetto</UiButton>
    </template>
</UiModal>
```

| Gruppo | Componenti |
|---|---|
| Azioni | `UiButton` (variant, size, icon, block, solid, loading, dish, arrow, href, `as`; con `href` + `disabled` diventa un link non attivabile, in `loading` resta focusabile e ignora i clic) · `UiClose` (`ariaLabel`) |
| Form | `UiField` (label, help, error, `required` con asterisco, `group` per più controlli: collega id, `aria-describedby`, `aria-invalid`) · `UiInput` (size, pill, valid, invalid, disabled, slot `#prefix` `#suffix`) · `UiTextarea` · `UiSelect` · `UiCombobox` (multiple, creatable, disabled, evento `create`/`search`) · `UiDatepicker` (v-model ISO, min, max, disabled; una data scritta male mostra l'errore invece di sparire) · `UiCheckbox` (anche `radio` e array, `ariaLabel`) · `UiSwitch` (`ariaLabel`) · `UiRange` · `UiFileDrop` (`disabled`, `invalid`) · `UiSegmented` (radiogroup con frecce, `disabled`, `ariaLabel`) |
| Superfici | `UiCard` (label, index, caption, art, `as`, slot `#foot`) · `UiSecHead` |
| Feedback | `UiBadge` · `UiChip` · `UiAlert` (`role` solo per messaggi urgenti comparsi dopo un'azione) · `UiToasts` + `useToast()` (`action` + `onAction`, pausa con mouse o focus) · `UiProgress` (`ariaLabel`) · `UiRing` (`ariaLabel`) · `UiSpinner` (`ariaLabel`) · `UiSkeleton` · `UiEmpty` · `UiTooltip` (descrive il controllo nello slot, Esc lo chiude) |
| Navigazione | `UiTopbar` · `UiBrand` · `UiStatus` · `UiMenu` · `UiVr` · `UiSidebar` (`v-model:open`, `ariaLabel`: pannello sotto i 1024px) · `UiNavGroup` · `UiNavLink` · `UiBreadcrumb` · `UiPagination` (`ariaLabel`) · `UiTabs` · `UiSteps` · `UiDropdown` + `UiDropdownItem` (`disabled`) + `UiDropdownDivider` |
| Overlay | `UiModal` (slot `#head`, `#foot`) e `UiOffcanvas` (slot `#head`, `#foot`, entrambi su `<dialog>`, `ariaLabel` se manca il titolo) |
| Dati | `UiTable` (ordinamento controllato, celle con slot `#cell-<chiave>`, con `@row-click` righe attivabili da tastiera ignorando clic su link/bottoni interni) · `UiStats` · `UiKpi` · `UiCountUp` · `UiDial` · `UiTiles` (`labels` consigliate per il nome accessibile di ogni tessera) · `UiBars` · `UiTimeline` · `UiAccordion` + `UiAccordionItem` (`v-model:open`) · `UiAvatar` |
| Effetti (solo landing) | `UiWater` (WebGL, pausa automatica fuori schermo e su `visibilitychange`) · `UiWordFill` (`as`) · direttiva `v-reveal` |

Prop rinominate (dicembre 2026): `label` → `ariaLabel` in `UiClose`, `UiSegmented`, `UiProgress`, `UiRing`, `UiSpinner`, `UiPagination`; `tag` → `as` in `UiCard`; l'evento `toggle` di `UiAccordionItem` diventa `update:open` (`v-model:open`).

Link con Inertia: `UiButton`, `UiBrand`, `UiMenu`, `UiNavLink`, `UiBreadcrumb` e `UiDropdownItem` accettano `:as="Link"`. I componenti sono pensati per browser/SPA (tutto ciò che tocca il DOM parte in `onMounted`; `useToast` usa uno stato reattivo di modulo lato client).

## Componenti (equivalenti Bootstrap)

| Bootstrap | Plancia |
|---|---|
| `.btn .btn-primary` / `-secondary` / `-outline-*` / `-link` | `.ui-btn .ui-btn-primary` / `-soft` / `-outline` / `-ghost` / `-link`; semantici `-success -warning -danger -info` (`.is-solid` per i pieni) |
| `.btn-sm .btn-lg` · `.btn-close` | `.ui-btn-sm .ui-btn-lg .ui-btn-block .ui-btn-icon .ui-btn-xl` · `.ui-close` |
| `.form-control .form-select .form-label .form-text` | `.ui-input .ui-select .ui-textarea .ui-form-label .ui-help` |
| `.input-group` · `.form-check` · `.form-switch` · `.form-range` | `.ui-input-group` · `.ui-check` (+`.ui-check-radio`) · `.ui-switch` (+`-lg`) · `.ui-range` |
| `.is-invalid .invalid-feedback` | `.is-invalid .is-valid .ui-feedback` |
| `.btn-group` (toggle) / nav-pills | `.ui-segmented` con radio: `<div class="ui-segmented" role="radiogroup" aria-label="…"><input type="radio" id="a"><label for="a">…</label>…</div>` |
| `.card .card-header/.card-body/.card-footer` | `.ui-card .ui-card-head .ui-card-body .ui-card-art .ui-card-foot .ui-card-caption` |
| `.list-group` | `.ui-list` (+`.ui-list-inset`) |
| `.badge` | `.ui-badge` + `-primary -info -success -warning -danger -soft -inset -dot -code` · `.ui-chip` |
| `.alert` | `.ui-alert` + `-info -success -warning -danger` (+`.ui-alert-solid`) |
| `.toast` | `Plancia.toast('testo', { variant: 'dark', timeout: 5000, action: 'Annulla', onAction() {…} })` |
| `.progress` · `.spinner-border` · `.placeholder` | `.ui-progress` + `.ui-ring` · `.ui-spinner` + `.ui-drop-loader` · `.ui-skeleton` |
| `.tooltip` / `.popover` | `data-ui-tip="…"` (`data-ui-tip-pos="bottom"`) · `.ui-popover` + `.ui-popover-title` |
| `.navbar` | `.ui-topbar` con `.ui-brand .ui-status .ui-menu .ui-vr` |
| `.nav-tabs` | `.ui-tabs .ui-tab` + `data-ui-tabs` |
| `.breadcrumb` · `.pagination` | `.ui-breadcrumb` · `.ui-pagination .ui-page` |
| `.dropdown` | `.ui-dropdown .ui-dropdown-menu .ui-dropdown-item` + `data-ui-toggle="dropdown"` |
| `.modal` · `.offcanvas` | `<dialog class="ui-modal">` · `<dialog class="ui-offcanvas">` (`.is-start` a sinistra) + `data-ui-toggle` / `data-ui-dismiss`; un `<div>` funziona ancora (ruolo e trappola del focus li mette il JS) |
| `.accordion` | `.ui-accordion` con `<details class="ui-accordion-item">` + `<summary class="ui-accordion-head">`; stesso `name` = una voce aperta alla volta (nativo, senza JS) |
| combobox (v6) | `<select data-ui-combobox [multiple] [data-ui-creatable]>` · Vue `UiCombobox` |
| datepicker (v6) | `<input data-ui-datepicker value="2026-12-24" [min] [max]>` · Vue `UiDatepicker` (v-model ISO) |
| `.table .table-hover` | `.ui-table .ui-table-hover` (+`-sm`, `-inset`, `.ui-sort`, `.is-num`) |
| `.container .row .col-md-6` | `.ui-container .ui-row .ui-col-md-6` (breakpoint `-sm -md -lg -xl`; come in Bootstrap `.ui-col-N` senza breakpoint vale a ogni larghezza, i figli senza classe occupano tutta la riga) (+`.ui-bento`, `.ui-stack`, `.ui-cluster`, `.ui-split`) |

Componenti senza equivalente in Bootstrap: `.ui-sec-head` (linea + etichette), `.ui-label`, `.ui-display` + `.ui-dim`, `.ui-stats .ui-stat-row .ui-stat-value`, `.ui-kpi`, `.ui-dial` (quadrante ad anelli), `.ui-tiles .ui-tile` (tessere on/off), `.ui-bars .ui-bar` (barre baseline), `.ui-timeline`, `.ui-steps`, `.ui-avatar`, `.ui-empty`, `.ui-dish`, `.ui-orb`, `.ui-mark`, `.ui-app` + `.ui-app-menu` (sidebar che diventa pannello sotto i 1024px).

Solo per le landing, da non usare nel gestionale: `.ui-pill-panel`, `.ui-logos`, `.ui-engraved`, `.ui-switch-lg`, `.ui-btn-icon.ui-btn-xl`, `data-ui-wordfill`, `data-ui-water`.

## Attributi JS

| Attributo | Effetto |
|---|---|
| `data-ui-toggle="dropdown"` | apre il `.ui-dropdown` padre (frecce ↑↓, Esc per chiudere) |
| `data-ui-toggle="modal\|offcanvas"` + `data-ui-target="#id"` | apre il pannello; Esc e il fondo lo chiudono, il focus torna al bottone |
| `data-ui-toggle="sidebar"` (`data-ui-target` facoltativo) su `.ui-app-menu` | sotto i 1024px apre la `.ui-sidebar` dell'app come pannello |
| `data-ui-dismiss="modal\|offcanvas\|alert\|toast"` | chiude il contenitore |
| `data-ui-tabs` su `.ui-tabs` | tab con `data-ui-target` sui pannelli (frecce, Home/Fine) |
| `data-ui-tip="…"` | tooltip; il testo diventa la descrizione accessibile del controllo |
| `select[data-ui-combobox]` (`multiple`, `data-ui-creatable`, `data-ui-placeholder`, `data-meta` sulle option) | ricerca con selezione singola/multipla e valori nuovi; il `<select>` resta nel form ed è sempre aggiornato (evento `ui:create` per i valori nuovi) |
| `input[data-ui-datepicker]` (`min`, `max` in ISO) | calendario italiano; l'input originale resta nel form con la data ISO, l'utente vede e digita gg/mm/aaaa |
| `data-ui-pressable` su `.ui-tile` | interruttore (aria-pressed) |
| `data-ui-count="1380"` (`data-ui-from`, `data-ui-dec`) | conta quando entra in vista, formattato in italiano |
| `data-ui-reveal` | entra in dissolvenza |
| `data-ui-wordfill` (`data-ui-dim="8"`) | le parole si colorano scorrendo |
| `data-ui-theme-toggle` | alterna chiaro/scuro, lo ricorda e aggiorna `aria-pressed` |
| `data-ui-water="ripple\|liquid"` (`data-cx`, `data-cy`, `data-scale`) | effetto acqua WebGL (`effects.js`) |

API: `Plancia.init(root)`, `.toast(msg, opts)`, `.open(el)`, `.close(el)`, `.count(el)`, `.setTheme('dark'|'light'|null)`, `.wake()` (accensione: superfici a rilievo, poi il contenuto), `.sleep()` (spegnimento: contenuto spento, poi tutto a filo), `.water(canvas, opts)`.

## Temi

Tutto passa dalle variabili di `tokens.css`, scritte una volta sola come `light-dark(chiaro, scuro)`. Il tema segue il dispositivo; per forzarlo usa `data-ui-theme="dark"` o `"light"` su `<html>` o su un contenitore. Per un brand diverso basta ridefinire `--ui-bg`, `--ui-surface-ink`, `--ui-accent` e le coppie `--ui-*-bg / --ui-*-fg`.

Token da conoscere oltre a colori e ombre:

| Token | Uso |
|---|---|
| `--ui-focus` | contorno di focus (2px) di tutti i controlli |
| `--ui-inset-field` | incasso dei campi, leggero come il segmented (solo ombra, senza bordo) |
| `--ui-ease-back` | curva con leggero rimbalzo per switch e spunte (lo switch acceso usa lo schema di colori opposto: nel tema chiaro è lo switch spento del tema scuro e viceversa) |
| `--ui-fg-subtle` | etichette, intestazioni, placeholder: ≥ 4.5:1 in entrambi i temi; `--ui-fg-faint` solo per testo disabilitato o decorativo |
| `--ui-success-solid(-h)` · `--ui-danger-solid(-h)` · `--ui-on-solid` | fondi pieni e hover dei bottoni `.is-solid` |
| `--ui-row-hover` · `--ui-row-selected` · `--ui-backdrop` · `--ui-orb` | righe, fondo dei pannelli, pomelli |
| `--ui-radius-field` · `--ui-radius-pop` · `--ui-radius-panel` | raggi di campi, popup, tabelle e liste |
| `--ui-z-sticky` … `--ui-z-toast` | scala livelli z-index centralizzata (da 20 a 1080) |
| `--ui-depth` · `--ui-depth-alert` | profondità (0 piatto, 1 pieno) che moltiplica la geometria di tutte le ombre; animate dall'accensione. `--ui-raise-lg-alert` è il rilievo delle card in allarme |
| `--ui-ink` | presenza del dato (0 spento, 1 visibile): opacità dei soli figli delle superfici, delle etichette dei campi e colore del valore nei campi, mentre l'accensione gira. Parte **dopo** `--ui-depth` (prima la forma, poi il dato); allo spegnimento si spegne per primo. Ad accensione finita `:root` prende `.ui-woke` e la regola si spegne |
| `--ui-dur-fast` · `--ui-dur` · `--ui-dur-slow` | durate delle transizioni (0.18s / 0.35s / 0.9s) |
| `--ui-control-h(-sm/-lg)` · `--ui-item-h` · `--ui-card-pad` · `--ui-cell-py/px` · `--ui-topbar-h` · `--ui-h1/2/3-size` | misure che cambiano con la densità (scala tipografica in `rem` per zoom 200%) |

### Densità

`data-ui-density="compact"` su `<html>` (o su un contenitore) porta i controlli a 32/36/44px, le voci di menu a 34px, le righe di tabella a circa 38px, il padding delle card a 20px e i titoli alla scala da applicazione (28/22/18px). È pensata per le schermate di lavoro del gestionale; la densità normale resta il default.

## Accessibilità

- Contrasto WCAG 2.2 AA in chiaro e scuro: testo ≥ 4.5:1, focus ed errori ≥ 3:1.
- Campi e caselle sono definiti dall'incasso, senza bordo: per scelta di stile il loro contorno resta sotto 3:1 (WCAG 1.4.11). Etichette sempre visibili; con il contrasto elevato di Windows i bordi compaiono.
- Focus sempre visibile (`--ui-focus`), anche su toast e pannelli appesi al `<body>`.
- Con il contrasto elevato di Windows (`forced-colors`) campi, card, stati selezionati e tracce restano disegnati con i colori di sistema.
- Tastiera: frecce, Home/Fine ed Esc su dropdown, tab, segmented, combobox e calendario; Esc dentro un menu non chiude il modal che lo contiene.
- `prefers-reduced-motion`: niente animazioni decorative né risveglio (rilievi pieni dal primo frame); spinner e caricamenti continuano, più lenti.
- Target di almeno 24px, anche per la rimozione dei chip.

## Regole di stile

- Profondità con luce e ombra, non con bordi. Le superfici sono **piatte**: card e contenitori di sezione senza ombra né bordo, separati dallo spazio. Il **rilievo esterno** segnala ciò che chiede attenzione (`.ui-card.is-alert`, `<UiCard alert>`) e le azioni; l'**incasso** va a campi, tracce e contenitori di dati.
- Niente sfumature su barre e tracce: tinta unita.
- Un solo elemento scuro per area: il bottone primario. Checkbox spuntate e passi completati restano incassati, con il segno scuro.
- Colori semantici nel testo o in tinte chiare, mai pieni salvo conferme distruttive (`.is-solid`).
- Titoli leggeri (300) con tracking negativo; etichette maiuscole 11px spaziate; numeri sempre tabulari.
- Movimento lento e con una causa; tutto rispetta `prefers-reduced-motion`.
- Il movimento è materia, un solo piano: la pagina. All'hover una superficie **sale** (crescono distanza e sfocatura dell'ombra, il colore è già pieno), al clic **affonda** passando dal piano, e non si sposta mai. Per questo ogni stato che cambia usa le liste d'ombra a quattro posti `--ui-m-*` (rilievo e incasso hanno la stessa struttura, quindi si interpolano invece di scattare) e i gradienti passano da `--ui-g-top`/`--ui-g-bot`, registrati con `@property`.
- **Accensione** (nel codice `wake`): la superficie si rivela passando da piatta a rilievo o incasso, poi compare il dato. All'apertura del documento le superfici (card, rilievi, incassi, KPI, statistiche, tabelle, tessere, liste) sono a filo: il fondo è `--ui-bg`, quindi del colore della pagina, e il dato è spento. `plancia.js` tiene la pagina ferma a filo finché DOM e font sono pronti (al massimo 1,2 s), poi: incassi e rilievi prendono forma con lo stesso gesto del bottone ghost all'hover (0,4 s da 0,1 s, curva `--ui-ease`, ombra nitida: spostamento e sfocatura crescono in proporzione), le card in allarme si staccano dal piano (0,35 s da 0,4 s) e solo a rilievo fatto compare il dato (`--ui-ink`, 0,22 s da 0,6 s). Fondo e ombre non sfumano mai: l'opacità tocca solo il contenuto. È CSS (`ui-wake`, `ui-wake-alert`, `ui-ink` su `:root`, `tokens.css`); intanto le transizioni dei componenti sono ferme (`.ui-waking`). `<html data-ui-wake="off">` la disattiva. Le ombre nuove vanno scritte con la geometria moltiplicata per `var(--ui-depth)` (o `--ui-depth-alert` per ciò che è in allarme), altrimenti restano fuori dall'accensione.
- **Spegnimento e cambi di pagina** (nel codice `sleep`): a ogni visita Inertia (`inertia:start`) la plancia si spegne al contrario dell'accensione: prima il dato (0,1 s), poi tutte le superfici tornano a filo insieme (0,18 s, come l'uscita dall'hover del ghost; `.ui-asleep` su `:root`); quando arriva la nuova pagina (`inertia:navigate`, anche avanti/indietro del browser) si riaccende come all'apertura. Il login funziona allo stesso modo: la pagina si accende al caricamento, all'accesso si spegne e si accende la Dashboard. Se la visita finisce senza cambiare pagina (errori di validazione) si riaccende la stessa. Ricaricamenti parziali (`only`/`except`), richieste asincrone e prefetch non lo toccano; niente spegnimento per inattività o scheda in secondo piano. Lo attivano `plancia.js` o il plugin Vue (una volta sola anche con entrambi).
- **Allo scroll**: all'accensione tutti i componenti con rilievo: card, rilievi, incassi, KPI, tabelle, tessere, liste, controlli dei form (campi, gruppi, select, textarea, check, switch, range, file, combobox, date, bottoni), alert, accordion, timeline, step, stati vuoti, calendario, tab, paginazione, avanzamento, anelli, quadranti, barre, badge, chip, avatar e marchi ( o qualsiasi elemento con `data-ui-wake-scroll`) che stanno sotto lo schermo restano a filo col dato spento (`data-ui-asleep`) e si accendono (`.ui-wake-in`: la forma sale in 0,4 s, alert da 0,3 s, il dato da 0,4 s) quando sono entrati di circa un quinto di schermo (bordo superiore sopra l'80% dell'altezza) o sono interamente a schermo; poi restano accesi. Lo stesso vale all'apertura per ciò che sbuca appena dal bordo. A fondo pagina si accende ciò che resta; se la pagina non scorre, niente aspetta. Nei bottoni l'etichetta non sfuma (è testo semplice): sale solo il rilievo. Conteggi (`data-ui-count`, `UiCountUp`) e `data-ui-reveal` partono alla stessa linea. In stampa sono sempre visibili. Con «riduci movimento» nessun effetto.
- Chip, alert e toast entrano ed escono "a filo": lo spazio si apre e la superficie sale (l'alert sprofonda nel suo incasso); in uscita torna a filo e lo spazio si chiude, le vicine scorrono. In JS lo fa `plancia.js`, in Vue `useMotion.js` (`enterEl`, `leaveEl`).
