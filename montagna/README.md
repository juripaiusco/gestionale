# Montagna

Versione **0.21.0** (`Montagna.version` in JS, `version` dal pacchetto Vue). Le versioni seguono [semver](https://semver.org/lang/it/): finché siamo sotto la 1.0 una versione minor può cambiare il comportamento visivo; le modifiche sono elencate in [Versioni](#versioni).

Il framework grafico del gestionale: superfici piatte, una **montagna per ogni stagione**, di giorno e di notte, e pochi strumenti analogici veri. Rilievo solo ad azioni e allarmi, incasso a campi e dati, luce ambra solo dentro gli strumenti, rosso solo per ritardo, perdita ed errore. È organizzato come Bootstrap 5: stessi componenti e stessi nomi semantici (`primary`, `success`, `danger`…), con il prefisso `ui-` per convivere con Tailwind nel gestionale.

CSS e JS puri, nessuna dipendenza e nessuna build: si usa nel gestionale (Laravel + Vite) come in qualsiasi altro progetto.

## Struttura

```
montagna/
├─ css/
│  ├─ montagna.css        punto d'ingresso: importa tutto dentro il layer CSS `ui`
│  ├─ stagioni.css            palette di base: quattro stagioni, giorno e notte, sette valori ciascuna
│  ├─ tokens.css              variabili divise per tipo: colore, superficie, luce e ombra, tipografia, spazio, raggio, misura, livello, tempo; densità
│  ├─ movimento.css           accensione e spegnimento della pagina
│  ├─ base.css                reboot dentro .ui-root, titoli, testo, etichette, numeri
│  ├─ layout.css              container, griglia 12 colonne, bento, stack, testata di sezione
│  ├─ eva.css                 modalità opt-in data-ui-style="eva" su tutti i componenti (layer ui.style)
│  ├─ wear.css                patina e usura industriale opt-in data-ui-wear="subtle|heavy" (layer ui.style)
│  ├─ utilities.css           utility minime + reveal / wordfill / reduced motion / forced-colors
│  └─ components/
│     ├─ buttons.css          bottoni, gruppi, icona, chiusura, caricamento
│     ├─ surfaces.css         rilievo, incasso, dish, orb, card, pannello pillola, list group
│     ├─ forms.css            campi, select, gruppi, checkbox, radio, switch, range, file, segmented
│     ├─ pickers.css          combobox e datepicker (pannello, lista opzioni, calendario)
│     ├─ feedback.css         badge, chip, alert, toast, progress, anello, spinner, skeleton, tooltip, popover, empty
│     ├─ navigation.css       brand, topbar, status, menu, sidebar, tabs, breadcrumb, pagination, stepper, dropdown
│     ├─ device.css           scocca dispositivo .ui-device
│     ├─ feritoia.css         schermata di accesso .ui-feritoia e passaggio verso l'app
│     ├─ orizzonte.css        incassi e uscite nel tempo .ui-orizzonte
│     ├─ data.css             tabelle, righe statistiche, KPI, quadrante, avatar, timeline, accordion, barre, tessere
│     ├─ instruments.css      strumenti: quadrante, valvole, barra, LED
│     └─ overlays.css         backdrop, modal, offcanvas
├─ img/usura/                 vernice scheggiata a 9 sezioni (card-1…4, scocca-1…4) e genera.js che le produce
├─ img/strumenti/             foto degli strumenti (quadrante, vetro, valvole, LED, tubo) e genera.html che le produce
├─ js/
│  └─ montagna.js         comportamenti con attributi data-ui-* (dropdown, modal, tab, toast, combobox, date, conteggi…)
├─ vue/
│  ├─ index.js                export di tutti i componenti + plugin app.use(Montagna)
│  └─ components/             64 componenti Vue 3 (<script setup>), più useToast, useField, useMotion, useStagione, useTema, orizzonte.js, vReveal
└─ docs/index.html            documentazione con tutti i componenti, esempi e codice
```

Apri `docs/index.html` nel browser per vedere tutto: ogni esempio ha il suo "Mostra codice" (HTML e Vue, con "Copia"), l'indice si filtra con la ricerca e dalla barra laterale si cambiano tema e densità.

**Browser**: il tema usa `light-dark()`, quindi servono Chrome/Edge 123, Safari 17.5 o Firefox 120 (2024 in poi).

## Uso

```html
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@300..700&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="montagna/css/montagna.css">

<body class="ui-root">
  <button class="ui-btn ui-btn-primary">Salva</button>
  <script src="montagna/js/montagna.js"></script>
</body>
```

`.ui-root` attiva il reboot e la tipografia solo dove serve: si può mettere su `<body>` o su un singolo contenitore, così il resto dell'app non cambia.

### Layer

Tutto il framework vive nel layer CSS `ui` (sottolayer `ui.tokens`, `ui.base`, `ui.layout`, `ui.components`, `ui.utilities`). Le utility battono i componenti senza `!important` e qualsiasi CSS scritto fuori dai layer batte il framework: per personalizzare basta scrivere le regole normalmente.

### Nel gestionale (Vite + Tailwind 4)

La cartella è alla radice del repo, fuori da `laravel/`. In `resources/css/app.css`, **prima di ogni altro import**:

```css
@layer theme, base, ui, components, utilities;
@import '../../../montagna/css/montagna.css';
@import 'tailwindcss';
```

La prima riga fissa l'ordine dei layer: il preflight di Tailwind (`base`) sta sotto il framework, le utility di Tailwind sopra. Così `class="ui-btn ui-btn-primary mt-4"` funziona come ci si aspetta, senza `!important`.

e in `resources/js/app.js`:

```js
import '../../../montagna/js/montagna.js';
```

Dopo aver montato HTML dinamico (in Vue: `onMounted`) chiama `Montagna.init(el)` per tab, tooltip, dropdown, drop zone, combobox, date, conteggi e reveal. Modal, offcanvas, accordion e toast funzionano per delega e non hanno bisogno di init; i dropdown aprono anche senza, ma i ruoli ARIA arrivano con `init`. Se Vite rifiuta il percorso fuori dalla root, aggiungi `server.fs.allow: ['..']` in `vite.config.js`.

## Componenti Vue

Stessi componenti, pronti per Vue 3 (nessuna dipendenza oltre a `vue`; Inertia è opzionale). Richiedono comunque il CSS del framework; `montagna.js` non serve.

```js
// resources/js/app.js
import Montagna from '../../../montagna/vue/index.js';
createApp({ render: () => h(App, props) }).use(plugin).use(Montagna).mount(el);
```

oppure import puntuale: `import { UiButton, UiTable } from '…/montagna/vue';`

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
| Superfici | `UiCard` (label, index, caption, art, `worn` 0–4, `bolts`, `as`, slot `#foot`) · `UiSecHead` |
| Feedback | `UiBadge` · `UiChip` · `UiAlert` (`role` solo per messaggi urgenti comparsi dopo un'azione) · `UiToasts` + `useToast()` (`action` + `onAction`, pausa con mouse o focus) · `UiProgress` (`ariaLabel`) · `UiRing` (`ariaLabel`) · `UiSpinner` (`ariaLabel`) · `UiSkeleton` · `UiEmpty` · `UiTooltip` (descrive il controllo nello slot, Esc lo chiude) |
| Navigazione | `UiTopbar` · `UiMarchio` (name, version, `as`) · `UiBrand` · `UiStatus` · `UiMenu` · `UiVr` · `UiSidebar` (`v-model:open`, `ariaLabel`: pannello sotto i 1024px) · `UiNavGroup` · `UiNavLink` · `UiBreadcrumb` · `UiPagination` (`ariaLabel`) · `UiTabs` · `UiSteps` · `UiDropdown` + `UiDropdownItem` (`disabled`) + `UiDropdownDivider` |
| Overlay | `UiModal` (slot `#head`, `#foot`) e `UiOffcanvas` (slot `#head`, `#foot`, entrambi su `<dialog>`, `ariaLabel` se manca il titolo) |
| Dati | `UiOrizzonte` (cime, uscite, righe, gruppo; evento `apri`) · `UiAmount` (label, value, unit, note, card, compact, alert) · `UiTable` (ordinamento controllato, celle con slot `#cell-<chiave>`, con `@row-click` righe attivabili da tastiera ignorando clic su link/bottoni interni) · `UiStats` · `UiKpi` · `UiCountUp` · `UiDial` · `UiTiles` (`labels` consigliate per il nome accessibile di ogni tessera) · `UiBars` · `UiTimeline` · `UiAccordion` + `UiAccordionItem` (`v-model:open`) · `UiAvatar` |
| Strumenti | `UiGauge` (value, max, redzone, unit, decimals, label) · `UiNixie` (value, digits, label) · `UiSegBar` (value, max, unit, mark, tone, showValue, label) · `UiLed` (state, on, blink, label) · `UiSparkline` · `UiScramble` |
| Landing | `UiWordFill` (`as`) · direttiva `v-reveal` |

Prop rinominate (dicembre 2026): `label` → `ariaLabel` in `UiClose`, `UiSegmented`, `UiProgress`, `UiRing`, `UiSpinner`, `UiPagination`; `tag` → `as` in `UiCard`; l'evento `toggle` di `UiAccordionItem` diventa `update:open` (`v-model:open`).

Link con Inertia: `UiButton`, `UiBrand`, `UiMenu`, `UiNavLink`, `UiBreadcrumb` e `UiDropdownItem` accettano `:as="Link"`. I componenti sono pensati per browser/SPA (tutto ciò che tocca il DOM parte in `onMounted`; `useToast` usa uno stato reattivo di modulo lato client).

## Componenti (equivalenti Bootstrap)

| Bootstrap | Montagna |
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
| `.toast` | `Montagna.toast('testo', { variant: 'dark', timeout: 5000, action: 'Annulla', onAction() {…} })` |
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

Componenti senza equivalente in Bootstrap: `.ui-sec-head` (linea + etichette), `.ui-label`, `.ui-display` + `.ui-dim`, `.ui-engraved` (testo inciso), `.ui-brand` (wordmark inciso), `.ui-mark` (logo quadrato con `P` incisa, taglie `-sm`/`-lg`), `.ui-stats .ui-stat-row .ui-stat-value`, `.ui-kpi`, `.ui-dial` (quadrante ad anelli), `.ui-tiles .ui-tile` (tessere on/off), `.ui-bars .ui-bar` (barre baseline), `.ui-timeline`, `.ui-steps`, `.ui-avatar`, `.ui-empty`, `.ui-dish`, `.ui-orb`, `.ui-app` + `.ui-app-menu` (sidebar che diventa pannello sotto i 1024px).

Solo per le landing, da non usare nel gestionale: `.ui-pill-panel`, `.ui-logos`, `.ui-switch-lg`, `.ui-btn-icon.ui-btn-xl`, `data-ui-wordfill`, `data-ui-water`.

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
| `data-ui-count="1380"` (`data-ui-from`, `data-ui-dec`) | conta quando entra in vista (se è già a schermo, quando compare il dato della pagina), formattato in italiano |
| `data-ui-reveal` | entra in dissolvenza (solo per contenuto senza rilievo: le superfici usano l'accensione) |
| `data-ui-wake-scroll` | aggiunge un elemento qualsiasi all'accensione allo scroll (vedi [Movimento](#movimento-accensione-e-spegnimento)) |
| `data-ui-wordfill` (`data-ui-dim="8"`) | le parole si colorano scorrendo |
| `data-ui-theme-toggle` | alterna chiaro/scuro, lo ricorda e aggiorna `aria-pressed` |
| `data-ui-gauge="14.4"` (`data-max`, `data-redzone`, `data-unit`, `data-decimals`) | disegna il quadrante; per cambiare valore `Montagna.gauge(el, v)` |
| `data-ui-nixie="126"` (`data-digits`, `data-label`) | disegna le valvole; per cambiare numero `Montagna.nixie(el, v)` |
| `data-ui-stagione-set="inverno\|primavera\|estate\|autunno\|auto"` | cambia stagione alla pagina |

API: `Montagna.init(root)`, `.toast(msg, opts)`, `.open(el)`, `.close(el)`, `.count(el)`, `.setTheme('dark'|'light'|null)`, `.setMotion('full'|'open'|'off')` (modalità di movimento), `.wake()` (accensione: superfici a rilievo, poi il contenuto), `.sleep()` (spegnimento: contenuto spento, poi tutto a filo), `.setStagione(nome)` (senza nome torna alla data), `.stagioneDi(data)`, `.gauge(el, v)`, `.nixie(el, v)`.

## Temi

Tutto passa dalle variabili. La palette sta in `stagioni.css`: sette valori per stagione, scritti come `light-dark(giorno, notte)`. `tokens.css` ne ricava superfici, ombre, fili e stati, quindi una stagione nuova o un brand diverso si aggiunge con sette righe.

- **Stagione**: la mette `montagna.js` (o il pacchetto Vue) secondo la data: 1° dicembre, 1° marzo, 1° giugno, 1° settembre. `data-ui-stagione` su `<html>` o su un contenitore la fissa. `stagioneDi(data)` serve quando la pagina segue un periodo scelto.
- **Giorno e notte**: seguono il dispositivo; `data-ui-theme="dark"` o `"light"` li fissa.
- **Significato dei colori**: roccia scura = già fatto, roccia = ciò che resta, neve = nessuna misura, rosso = ritardo, perdita, errore. `success` è roccia scura, `warning` è inchiostro: lo stato va sempre anche scritto.
- **Luce ambra** (`--ui-lume*`): solo dentro gli strumenti.

Token da conoscere oltre a colori e ombre:

| Token | Uso |
|---|---|
| `--ui-focus` | contorno di focus (2px) di tutti i controlli |
| `--ui-inset-field` | incasso dei campi, leggero come il segmented (solo ombra, senza bordo) |
| `--ui-ease-back` | curva con leggero rimbalzo per switch e spunte (lo switch acceso usa lo schema di colori opposto: nel tema chiaro è lo switch spento del tema scuro e viceversa) |
| `--ui-fg-subtle` | etichette, intestazioni, placeholder: ≥ 4.5:1 in entrambi i temi; `--ui-fg-faint` solo per testo disabilitato o decorativo |
| `--ui-success-solid(-h)` · `--ui-danger-solid(-h)` · `--ui-on-solid` | fondi pieni e hover dei bottoni `.is-solid` |
| `--ui-row-hover` · `--ui-row-selected` · `--ui-backdrop` · `--ui-orb` | righe, velo dietro modal e pannelli, pomelli |
| `--ui-backdrop-blur` | sfocatura della pagina dietro un modal (6px). Il velo del pannello laterale non sfoca: la pagina accanto resta leggibile. Apertura in `--ui-dur` con `--ui-ease`, chiusura al contrario in `--ui-dur-fast`; il pannello esce dal lato da cui è entrato |
| `--ui-radius-field` · `--ui-radius-pop` · `--ui-radius-panel` | raggi di campi, popup, tabelle e liste |
| `--ui-z-sticky` … `--ui-z-toast` | scala livelli z-index centralizzata (da 20 a 1080) |
| `--ui-depth` · `--ui-depth-alert` | profondità (0 piatto, 1 pieno) che fa uscire tutte le ombre da sotto il bordo; animate dall'accensione. `--ui-raise-lg-alert` è il rilievo delle card in allarme |
| `--ui-ink` | presenza del dato (0 spento, 1 visibile): opacità dei soli figli delle superfici, delle etichette dei campi e colore del valore nei campi, mentre l'accensione gira. Parte **dopo** `--ui-depth` (prima la forma, poi il dato); allo spegnimento si spegne per primo. Ad accensione finita `:root` prende `.ui-woke` e la regola si spegne |
| `--ui-dur-fast` · `--ui-dur` · `--ui-dur-slow` | durate delle transizioni (0.18s / 0.35s / 0.9s) |
| `--ui-control-h(-sm/-lg)` · `--ui-item-h` · `--ui-card-pad` · `--ui-cell-py/px` · `--ui-topbar-h` · `--ui-h1/2/3-size` | misure che cambiano con la densità (scala tipografica in `rem` per zoom 200%) |

### Densità

`data-ui-density="compact"` su `<html>` (o su un contenitore) porta i controlli a 32/36/44px, le voci di menu a 34px, le righe di tabella a circa 38px, il padding delle card a 20px e i titoli alla scala da applicazione (28/22/18px). È pensata per le schermate di lavoro del gestionale; la densità normale resta il default.

## Movimento: accensione e spegnimento

La pagina si **accende** quando la pagina si apre e si **spegne** quando la si lascia. Nel codice i nomi sono `wake` e `sleep`. Il gesto è quello del bottone ghost all'hover: la superficie parte a filo della pagina e si stacca dal piano, nitida, con la curva `--ui-ease`. Il CSS anima, il JS decide quando.

### Principi

1. **Prima la forma, poi colore e dato.** Tutte le superfici con rilievo o incasso (compresi bottoni primari, solid, soft e controlli colorati) emergono nel colore dello sfondo `--ui-bg`, come il bottone ghost; le luci leggere dei rilievi chiari accompagnano `--ui-depth`. Solo a forma completa si accendono colori pieni/tinte, fili piatti, etichette e contenuti (`--ui-ink`). Allo spegnimento al contrario: prima si spengono colore e dato tornando perla, poi i rilievi rientrano a filo.
2. **La forma non sfuma mai.** Rilievi e incassi salgono da filo, anche dentro una card: un campo, un bottone o una tabella incassata non compaiono in dissolvenza. In dissolvenza va solo il dato (testi, etichette, contenuti) e, sopra una forma già salita in `--ui-bg`, colori pieni, tinte e fili. Una dissolvenza sulla forma nasconde il cambio di rilievo.
3. **Un solo valore muove tutto.** Ogni ombra è già al suo posto ed esce da sotto il bordo con `--ui-depth`; animare quel numero fa salire l'intera pagina in modo coerente.
4. **Si accende ciò che si vede.** Ciò che è sotto lo schermo aspetta a filo e si accende quando l'utente ci arriva scorrendo, una volta sola.
5. **Movimento con una causa**: apertura, cambio di pagina, scroll. Niente spegnimento per inattività o scheda in secondo piano.

### Tempi

| Fase | Cosa | Durata | Parte a |
|---|---|---|---|
| Accensione | rilievi e incassi (`ui-wake` → `--ui-depth`) | 0,46 s | 0,06 s |
| | card in allarme (`ui-wake-alert` → `--ui-depth-alert`) | 0,34 s | 0,18 s |
| | dato (`ui-ink` → `--ui-ink`) | 0,28 s | 0,52 s |
| Allo scroll (`.ui-wake-in`) | forma / alert / dato | 0,4 / 0,35 / 0,22 s | 0 / 0,3 / 0,4 s |
| Spegnimento (`.ui-asleep`) | dato (`ui-sleep-ink`) | 0,16 s | 0 |
| | superfici a filo (`ui-sleep`) | 0,26 s | 0,16 s |

Curva `--ui-ease` per la forma, `ease-out` per il dato, `ease-in` per lo spegnimento del dato. Ritoccare un tempo significa ritoccare l'ordine: all'accensione il dato parte a forme complete, allo spegnimento le forme partono a dato sparito. Mai insieme.

### CSS (`movimento.css`, `tokens.css`, `forms.css`, `utilities.css`)

- **Variabili animabili** (registrate con `@property`, numeri da 0 a 1): `--ui-depth` (rilievo di tutto), `--ui-depth-alert` (rilievo extra di ciò che è in allarme), `--ui-ink` (presenza del dato).
- **Ombre**: ogni token d'ombra (`--ui-raise-*`, `--ui-inset-*`, `--ui-m-*`, …) ha spostamento e sfocatura fissi, quelli finali, e lega alla profondità solo l'estensione: `X Y S calc(K * var(--ui-depth) - K)`, con `K` = spostamento maggiore + sfocatura (es. `3px 4px 7px calc(11px * var(--ui-depth) - 11px)`). Se crescesse lo spostamento, il rilievo scorrerebbe: i campi sembrerebbero salire e i bottoni scendere. I fili senza sfocatura restano `calc(Npx * var(--ui-depth))`. Ciò che è in allarme usa `--ui-depth-alert`. I token sono dichiarati su `:root, [data-ui-asleep], .ui-wake-in`: così ogni elemento spento ricalcola le sue ombre con la sua profondità.
- **Animazioni**: `ui-wake`, `ui-wake-alert`, `ui-ink` su `:root` all'apertura e su `.ui-wake-in` allo scroll; `ui-sleep-ink` e `ui-sleep` su `:root.ui-asleep`. Tutte con `backwards`/`forwards`: prima di partire la pagina è a filo.
- **Il colore e il dato** (`--ui-ink`) si applicano, solo mentre serve (`:where(:root:not(.ui-woke), [data-ui-asleep], .ui-wake-in)`, così non alterano mai `:hover`/`:active`), a:
  - figli dei contenitori del dato (card, rilievi, incassi, KPI, statistiche, tabelle, liste, alert, accordion, timeline, step, stati vuoti, calendario, campi, fieldset) che **non hanno forma propria** (`opacity`): testi, etichette, aiuti, messaggi, tabelle. Mai la superficie né le forme (l'elenco `WAKE_SCROLL` più tessere e segno del vuoto): un campo, un bottone o una tabella incassata dentro una card salgono come fuori. I contenitori puri che stanno in mezzo (un `<div>` che raggruppa bottoni, una riga di tabella con un bottone) li segna il JS con `data-ui-host`: anche lì sfuma solo ciò che non ha forma, e i filetti di queste righe (bordi di tabella, righe di lista e di statistiche, accordion) seguono il dato col colore;
  - testo di check e switch (`opacity`);
  - colori pieni, tinte, fili piatti, testi e icone dei controlli (bottoni primari/solid/outline/ghost/soft, badge, chip, pallini alert e alert solid, barre progress e anelli, spunte check, piste accese degli switch, segmented, combobox, datepicker, avatar, tab e paginazione) tramite `color-mix()` verso `--ui-bg` o `transparent` nel layer dei componenti; i bottoni `primary` e `.is-solid` salgono prima in puro rilievo perla e sfumano poi nella loro ombra finale.
  - Le luci superficiali dei rilievi chiari (`--ui-bg-raised`, `--ui-bg-raised-2`, `--ui-orb`) partono da `--ui-bg` e crescono insieme a `--ui-depth`, solo mentre l'accensione gira: a riposo valgono i colori pieni, senza `color-mix()`.
- **Stati della pagina** su `<html>`: `.ui-waking` (accensione in corso: transizioni ferme, altrimenti ripartirebbero a ogni fotogramma), `.ui-woke` (accesa: le regole del dato si spengono), `.ui-asleep` (spenta). Sugli elementi: `[data-ui-asleep]` (in attesa sotto lo schermo), `.ui-wake-in` (si sta accendendo allo scroll).
- **Elenchi del dato**: i contenitori del dato (`:is()` della regola in `movimento.css`, `CONTAINERS` in JS) e le forme (`:not()` della regola, `FORMS` in JS: `WAKE_SCROLL` più `.ui-tile` e `.ui-empty-mark`). Se ne cambi uno, cambia tutti i punti (`tokens.css`, `montagna.js`, `useMotion.js`).
- **Senza JS** l'accensione all'apertura funziona comunque (è solo CSS); mancano attesa dei font, accensione allo scroll, spegnimento tra le pagine e i marcatori `data-ui-host`: un contenitore puro con bottoni dentro una card sfuma in blocco.

### JS (`montagna.js`) e Vue (`useMotion.js`)

Il JS non anima: mette e toglie classi e attributi. I due file sono gemelli e vanno tenuti allineati.

- **Attesa del caricamento** (solo `montagna.js`, pagine statiche): mette in pausa a tempo 0 le animazioni di accensione finché DOM e font sono pronti, poi le fa partire; tetto 1,2 s, la pagina non resta mai ferma. Nel gestionale Inertia monta la pagina quando è pronta e non serve.
- **`watchWake()`**: durante l'accensione mette `.ui-waking`; quando finisce l'ultima animazione (`ui-ink`) toglie `.ui-waking` e mette `.ui-woke`. Trattiene il dato della pagina fino all'avvio di `ui-ink` (vedi Conteggi).
- **`markHosts()`**: segna con `data-ui-host` i contenitori puri dentro i contenitori del dato (contengono una forma e niente testo sciolto). Gira in `holdBelow()` su tutta la pagina e in `wakeIn()` sull'elemento che si accende.
- **`holdBelow()`**: marca `data-ui-asleep` sugli elementi di `WAKE_SCROLL` sotto la linea di accensione (esclusa `.ui-sidebar` e solo il contenitore più esterno: ciò che sta dentro una card spenta segue la card; all'apertura resta acceso tutto ciò che è già interamente visibile nel primo schermo). La linea dipende dal viewport: **65% dall'alto** (`-35%` dal fondo) su desktop da `768px` in su, così il rilievo sale dove cade lo sguardo e non nella fascia bassa della finestra; **80% dall'alto** (`-20%` dal fondo) su mobile sotto i `768px`. Un `IntersectionObserver` (`wakeMargin()`, aggiornato se il viewport attraversa `768px`) passa gli elementi a `.ui-wake-in` quando superano la linea; a fine animazione restano accesi. Entro `48px` dal fondo pagina (`wakeRest()`) si accende ciò che resta in coda. `wakeIn()` segue solo gli eventi `animationstart`/`animationend` (tetto di 900 ms per ciò che non anima, per esempio un elemento nascosto) e toglie `.ui-wake-in` a tutti insieme in un frame: niente `getAnimations()` né ricalcoli forzati per elemento, così centinaia di righe si accendono a fondo pagina senza bloccare.
- **`WAKE_SCROLL`**: superfici (card, rilievi, incassi, dish, orb, KPI, statistiche, tabelle, tessere, liste, pannelli, segmented), controlli dei form (fieldset, campi, gruppi, input, select, textarea, check, switch, range, file, combobox, datepicker, bottoni, gruppi di bottoni, chiudi), componenti (alert, accordion, timeline, step, stati vuoti, calendario, tab, paginazione, avanzamento, anelli, spinner, skeleton, drop-loader, quadranti, barre, badge, chip, avatar, marchi) e `[data-ui-wake-scroll]`.
- **API**: `Montagna.wake()` / `wake()` riaccende la pagina; `Montagna.sleep()` / `fallAsleep()` la spegne (toglie `.ui-woke`, mette `.ui-asleep`).
- **Inertia** (`listenInertia()`, chiamata dal plugin Vue): `inertia:start` spegne, `inertia:navigate` riaccende (anche avanti/indietro); una visita che finisce senza cambiare pagina (errori di validazione) riaccende la stessa. Ricaricamenti parziali, richieste asincrone e prefetch non toccano niente. Con `montagna.js` e plugin Vue insieme gli ascoltatori si registrano una volta sola.
- **Passaggio** (`withInertiaSleep()` con `isShellPage`): tra una pagina senza cornice e una con la cornice `<html>` prende `data-ui-passaggio="entra | esce"` finché la pagina nuova è accesa. Il gesto è nei keyframe `ui-passaggio-*` del CSS: il cambio ne aspetta la durata. Con movimento ridotto o fermo non c'è.
- **Attesa di un caricamento lento** (`withInertiaSleep()` con `waitMs`): oltre `waitMs` millisecondi il contenuto di `[data-ui-page-scope]` va a filo nel colore della pagina, in due tempi (prima sparisce il dato, poi le forme affondano: 840 ms), e, finito il gesto, compare `UiPageLoader` per almeno 300 ms. La pagina nuova, o la stessa se la visita fallisce, riemerge al contrario, prima le forme e poi il dato, in 1,4 s (`data-ui-slow`, per tutto il gesto). Funziona anche con `data-ui-motion="off"`; con il movimento ridotto il contenuto sparisce e torna senza gesto. Chi ricarica lo stesso percorso (ricerca, filtri, ordine) tiene la pagina se contiene `[data-ui-wait-list]`: `waiting` vale `'list'` e l'elenco si disattiva con `aria-busy="true"` su `.ui-table-wrap`. Ricaricamenti parziali, richieste asincrone e prefetch sono esclusi. Senza `waitMs` non cambia niente.
- **Conteggi** (`data-ui-count`, `UiCountUp`) e `data-ui-reveal` / `vReveal` partono alla stessa linea responsiva dell'accensione allo scroll (`observeWakeLine()` in Vue), con sblocco nella coda a fondo pagina (entro `48px`). Se sono già interamente nel primo schermo partono **quando compare il dato della pagina** (avvio di `ui-ink` su `:root`), all'apertura e dopo ogni cambio di pagina: fino ad allora il contatore mostra `from`, così si vede contare. Con `prefers-reduced-motion` partono subito. I conteggi dentro una superficie spenta partono sincronizzati con l'avvio di `ui-ink` del contenitore, senza consumare il conteggio a dato invisibile né ripartire allo scroll successivo.

### HTML

- `<html data-ui-wake="off">` disattiva l'accensione (rilievi pieni dal primo fotogramma).
- `<html data-ui-motion="open | off">` è la modalità scelta da chi usa l'app: `open` forma tutta la pagina all'apertura senza attese allo scroll, `off` la tiene ferma; senza attributo è completa. La scrivono `setMotion()` e i bottoni `data-ui-motion-set`. Il movimento ridotto del sistema vince sempre.
- `data-ui-wake-scroll` su un elemento qualsiasi lo aggiunge all'accensione allo scroll: serve per superfici disegnate a mano (per esempio gli incassi custom delle pagine in `_mockup/_test/`).
- I componenti piatti senza rilievo (badge colorati, alert solid, bottoni outline/ghost, tab) restano in `--ui-bg` durante la fase 1 e accendono tinta, filo e testo insieme nella fase 2 (`--ui-ink`).

### Accessibilità e stampa

- `prefers-reduced-motion`: niente accensione né spegnimento; rilievi e dato pieni subito (`utilities.css` toglie le animazioni e forza `--ui-depth`, `--ui-depth-alert` e `--ui-ink` a 1 anche su `[data-ui-asleep]`; vale anche in stampa e con `forced-colors`).
- Contrasto elevato di Windows (`forced-colors`): le ombre non esistono, quindi niente accensione né spegnimento; tutto acceso dal primo fotogramma.
- In stampa tutto è acceso e visibile.
- Il contenuto spento resta nel DOM e accessibile agli screen reader: l'accensione è solo visiva.

### Checklist per un componente nuovo

1. Ombre scritte con i token o con spostamento e sfocatura fissi e l'estensione legata a `var(--ui-depth)` (`--ui-depth-alert` se è in allarme), come sopra. Un'ombra fissa resta fuori dall'accensione.
2. Stati che cambiano (hover, attivo) con le liste a quattro posti `--ui-m-*`, così si interpolano.
3. Aggiungi la classe radice a `WAKE_SCROLL` in `montagna.js` **e** `useMotion.js`, e all'elenco delle forme (`:not()`) della regola del dato in `movimento.css`.
4. Se contiene dato da far comparire dopo il rilievo, aggiungila anche ai contenitori del dato (`movimento.css` e `CONTAINERS` nei due JS). Se ha forma propria ma anche un testo suo, accendi il testo con una regola `--ui-ink` nel layer dei componenti (come `.ui-dial-value`); se ha un valore digitato (come un campo), usa la regola sul colore in `forms.css`.
5. Verifica a fotogrammi: a filo all'apertura, forma che sale, poi il dato, anche dentro una card; sotto lo schermo deve restare spento (anche le etichette) finché non ci arrivi; allo spegnimento prima il dato, poi la forma. Controlla anche la larghezza su mobile (`scrollWidth` uguale alla larghezza dello schermo).

## Accessibilità

- Contrasto WCAG 2.2 AA in chiaro e scuro: testo ≥ 4.5:1, focus ed errori ≥ 3:1.
- Campi e caselle sono definiti dall'incasso, senza bordo: per scelta di stile il loro contorno resta sotto 3:1 (WCAG 1.4.11). Etichette sempre visibili; con il contrasto elevato di Windows i bordi compaiono.
- Focus sempre visibile (`--ui-focus`), anche su toast e pannelli appesi al `<body>`.
- Con il contrasto elevato di Windows (`forced-colors`) campi, card, stati selezionati e tracce restano disegnati con i colori di sistema.
- Tastiera: frecce, Home/Fine ed Esc su dropdown, tab, segmented, combobox e calendario; Esc dentro un menu non chiude il modal che lo contiene.
- `prefers-reduced-motion`: niente animazioni decorative né accensione (rilievi pieni dal primo frame); spinner e caricamenti continuano, più lenti.
- Target di almeno 24px, anche per la rimozione dei chip.

## Regole di stile

- Profondità con luce e ombra, non con bordi. Le superfici sono **piatte**: card e contenitori di sezione senza ombra né bordo, separati dallo spazio. Il **rilievo esterno** segnala ciò che chiede attenzione (`.ui-card.is-alert`, `<UiCard alert>`) e le azioni; l'**incasso** va a campi, tracce e contenitori di dati.
- Niente sfumature su barre e tracce: tinta unita, con tratteggio diagonale tecnico (`.ui-progress-hatch`) e tacche analogiche (`.ui-progress-ticks`, `.ui-range-ticks`, `.ui-kpi-scale`) per residui e misure.
- Un'azione principale per area: il bottone primario, pieno nell'inchiostro della stagione (`.ui-btn-primary`). Checkbox spuntate e passi completati restano incassati, con il segno scuro.
- Colori semantici nel testo, in spie incassate (`.ui-dish.is-signal/-success/-warning/-danger/-info`) o in tinte chiare, mai pieni salvo il primario e le conferme distruttive (`.is-solid`).
- **Un solo rosso** (`--ui-danger`): ritardo, perdita, errore. Tutto il resto è roccia o inchiostro della stagione. L'ambra sta solo dentro gli strumenti.
- **Strumenti**: pochi per pagina, ognuno mostra una misura vera con il valore esatto scritto. Il prompt con cui sono stati disegnati è nelle docs, accanto agli esempi: per cambiarli si parte da lì.
- **Montagna nei grafici**: altezza = denaro, larghezza = tempo, cima = traguardo, valle = denaro che esce, linea tratteggiata = oggi. Ogni forma ha il numero accanto (docs, sezione «Cime, valli e orizzonte»).
- Carattere display **DINish** (`--ui-font-display`, `.ui-display`) per titoli, cifre e strumenti. **Niente testo in rilievo o inciso** per marchio, versione e titoli del gestionale: marchio piatto (`.ui-marchio`), titoli di pagina in IBM Plex Sans (`.ui-page-title`), un carattere diverso dal marchio. `.ui-engraved` resta nel framework per altri usi; se serve un titolo inciso è sempre `.ui-engraved.ui-title-engraved`.
- **Usura e stile EVA** sono un accento: un solo pezzo per vista, e solo se il segno del tempo significa qualcosa (una scadenza, un ingresso, uno strumento).
- Titoli leggeri (300) con tracking negativo; etichette maiuscole 11px spaziate; numeri sempre tabulari (con `.ui-num-dec` per decimali attenuati); `JetBrains Mono` per codici (`.ui-badge-code`), scorciatoie (`.ui-kbd`) e indici tecnici (`.ui-sec-index`).
- Movimento lento e con una causa; tutto rispetta `prefers-reduced-motion`.
- Il movimento è materia, un solo piano: la pagina. All'hover una superficie **sale** (crescono distanza e sfocatura dell'ombra, il colore è già pieno), al clic **affonda** passando dal piano, e non si sposta mai. Per questo ogni stato che cambia usa le liste d'ombra a quattro posti `--ui-m-*` (rilievo e incasso hanno la stessa struttura, quindi si interpolano invece di scattare) e i gradienti passano da `--ui-g-top`/`--ui-g-bot`, registrati con `@property`.
- Accensione, spegnimento e accensione allo scroll seguono le regole di [Movimento: accensione e spegnimento](#movimento-accensione-e-spegnimento).
- **Anti-slop** (da [unslop](https://github.com/heydamir/unslop)): niente gradienti viola, bagliori, emoji come etichette, testi urlati o spaziature irregolari. Una schermata nuova si controlla in quest'ordine: spazi, colore, icone, testi, tipografia, layout, dettagli, visual, movimento. I visual mostrano dati veri del gestionale (ore, contenitori, fatture), mai decorazioni generiche; una schermata già buona si rifinisce, non si ridisegna.
- Grafici: tracce sottili in tinta unita (`.ui-spark`), un solo colore per serie, riferimento tratteggiato per obiettivi e budget; niente assi, griglie o legende dove basta un numero accanto.
- Chip, alert e toast entrano ed escono "a filo": lo spazio si apre e la superficie sale (l'alert sprofonda nel suo incasso); in uscita torna a filo e lo spazio si chiude, le vicine scorrono. In JS lo fa `montagna.js`, in Vue `useMotion.js` (`enterEl`, `leaveEl`).

## Come bilanciare Minimale ed EVA

> La base è minimale. Lo stile EVA è un accento: un solo pezzo per vista.

Montagna contiene insieme il **design minimale** (default) e la **modalità EVA** (`data-ui-style="eva"` e `data-ui-style="eva-full"`). Non sono due temi alternativi da applicare a tappeto: **EVA serve per accompagnare visivamente l'occhio** verso gerarchie, separazioni di zona e azioni. Se tutta la pagina è in EVA, ogni elemento torna sullo stesso piano e l'effetto guida si perde.

**Regole pratiche quando si crea una pagina:**
1. **Parti dal Minimale come base calma**, poi porta in EVA solo i blocchi che devono guidare lo sguardo (fasce di priorità, card operative/allerta, barre d'azione, tabelle dense, overlay).
2. **Form minimali**: card piatte `.ui-card-surface` e campi incassati, senza `data-ui-style`. Se un form ha bisogno dell'accento EVA (`data-ui-style="eva"`, bilanciato), lo prendono card, testate, alert e pulsanti; i **campi di inserimento** (`input`, `select`, `textarea`, `checkbox`, `switch`, `file`) restano nel loro incasso minimale senza bordo così il form non si appesantisce. Usa `data-ui-style="eva-full"` (o `data-ui-fields="eva"`) solo in pannelli tecnici molto compatti o sfondi senza ombre.
3. **Gerarchia a 3 livelli solo dove serve separare urgenze da contesto**: nelle dashboard e nei cruscotti usa `.ui-card-l1` (azione richiesta: rilievo + barra sinistra `3px` nell'inchiostro della stagione), `.ui-card-l2` (stato operativo: superficie + bordo `1px`, rilievo leggero) e `.ui-card-l3` (riepiloghi/totali: incassati, mai ombra in rilievo), organizzati con `.ui-sec-head-eva`.
4. **Un solo pieno**: massimo un elemento pieno per vista (l'azione principale); negli altri casi lascia parlare superficie, bordo e rilievo.
5. **Matrice rapida per tipo di schermata**:
   - *Dashboard / cruscotti*: gerarchia EVA a 3 livelli (`L1 → L2 → L3`) + `.ui-sec-head-eva`.
   - *Form di creazione/modifica*: base minimale (card piatte, campi incassati).
   - *Liste / tabelle CRUD*: base minimale con azioni e filtri nitidi; EVA solo se la densità richiede separazione netta tra barra strumenti e tabella.
   - *Login / schermate focalizzate*: base minimale calma, un solo contenitore protagonista.

## Usura: quando e quanta

- `.ui-worn` sta sulla singola card o su `.ui-device-body`. `data-ui-wear` sul contenitore porta solo grana, vetro e tasti vissuti: non consuma più le card al suo interno.
- Livelli con `data-ui-worn` (`<UiCard :worn="n">`, `0` = nessuna): **1** leggera, **2** media (predefinita, `worn` senza valore), **3** forte, **4** estrema. Il disegno di partenza è lo stesso, quindi salendo di livello le schegge crescono invece di cambiare posto.
- Il livello può seguire un dato, come una scadenza che si avvicina, a due condizioni: il dato è anche scritto, e le soglie stanno nella pagina, non in Montagna.
- Una card usurata per vista, due al massimo: se tutto è consumato niente chiede attenzione.
- `.ui-bolts` riserva 38px ai lati, così le viti non toccano il testo.
- In `forced-colors` e in stampa usura e viti spariscono; al risveglio arrivano col dato (`--ui-ink`).
- Immagini nuove: `generaUsura({ seme, forma, misura, forza })` in `img/usura/genera.js`, esportate in WebP. Card: `seme 12`, `misura 20`, forza `.7 / 1 / 1.6 / 2.3`. Scocca: `seme 7`, `forma 'smusso'`, `misura 26`, forza `.7 / 1.15 / 1.6 / 2.3`.

## Versioni

### 0.21.0 · 2 gennaio 2027

- **Attesa dei caricamenti lenti**: opzione `waitMs` di `withInertiaSleep()`, stato `waiting` e `waitLoader` esportati da `vue/index.js`. Vedi «Inertia».
- **Dato e forme in due tempi** all'apertura, allo spegnimento e nel passaggio della feritoia: prima si sovrapponevano. Nella feritoia seguono il dato anche marchio e anello di fuoco.
- **`UiPageLoader`** senza velo; `--ui-page-loader-start` lo centra sulla colonna del contenuto. Con `waitMs` segue l'attesa condivisa e `delay` non conta.
- **`.ui-table-wrap[aria-busy="true"]`**: elenco disattivato mentre si aggiorna.
- **Correzioni**: all'inizio dell'addormentamento di `[data-ui-page-scope]` il rilievo non salta più a filo e ritorno; la maniglia di `.ui-textarea` sparisce a pagina a filo; un contenuto già a filo non si riaccende quando si spegne tutta la pagina.

### 0.20.0 · 1 gennaio 2027

- **`.ui-breadcrumb-title` / `UiBreadcrumb title`**: il percorso è il titolo di pagina, su una riga. La voce corrente è l'`<h1>` con il carattere di `.ui-page-title`, le altre sono in grigio e peso normale. Prima la variante aveva un carattere suo, leggero.
- **Nuovo `.ui-form-split`**: sezione di form larga quanto la pagina, con il titolo a lato e i campi fino a 820px. Da 900px di spazio del contenitore; sotto, il titolo torna sopra i campi.
- **Calendario**: sotto i 374px di schermo si restringe ai margini di una card e non fa più scorrere la pagina di lato.

### 0.19.0 · 1 gennaio 2027

- **`UiOrizzonte`, nuova prop `gruppo`**: lavori senza data in righe sotto i progetti, separati da una linea, un titolo e una didascalia. Stanno fuori dall'asse del tempo: la barra è il pacchetto intero, con la tacca della soglia e la quota usata a destra. Senza la prop le righe non cambiano.
- **`UiOrizzonte`, legenda in alto a destra**, sulla riga del titolo, invece che in fondo, e ridotta ai tre colori delle barre. Più corta anche la frase di riposo. Tolto lo slot `#dati`, che occupava quell'angolo.
- **`.ui-amount.is-compact` / `UiAmount compact`**: la card con l'importo in una versione bassa, con la cifra fino a 32px.

### 0.18.1 · 1 gennaio 2027

- **Feritoia**: il marchio sta sopra la fessura (`.ui-feritoia-marchio`), a filo del telaio, in ogni schermata. Sotto restano il titolo del passaggio, se c'è, e lo stato: la riga c'è anche vuota, così i campi non si spostano.
- **Telefono**: la fessura comincia un po' più in basso per far posto al marchio.
- **Firma della feritoia** (`.ui-feritoia-piede`): in fondo alla pagina, al centro, nel colore della roccia.
- **Accensione sul posto**: le ombre hanno da subito la posizione finale ed escono da sotto il bordo, invece di scorrere mentre crescono. I bottoni pieni hanno una sola ombra dall'inizio alla fine, senza rilievo neutro da scambiare. A riposo, in hover e al clic l'aspetto non cambia.

### 0.18.0 · 31 dicembre 2026

- **Nuovo `UiOrizzonte`** (`components/orizzonte.css`, geometria in `vue/components/orizzonte.js`): incassi come cime, uscite come valli e una riga per lavoro, sullo stesso asse del tempo e con la stessa scala in euro. Si legge con mouse, tastiera e dito (primo tocco legge, secondo apre).
- **Nuovo `.ui-marchio` / `UiMarchio`**: marchio piatto con la cima innevata. Sostituisce il nome inciso nel gestionale; `.ui-brand` e `.ui-engraved` restano.
- **Nuovo `.ui-page-title`**: titolo di pagina in IBM Plex Sans.
- **Nuovo `.ui-amount` / `UiAmount`**: una cifra grande al centro con l'unità piccola.
- **Visori**: `.is-fixed` dà misura fissa alle caselle (`--n` caratteri), così il visore non si sposta quando cambiano i valori. Etichette più scure: il contrasto passa da circa 3,5:1 a oltre 4,5:1.
- **`setTheme()` e `tema` in Vue** (`useTema.js`), gemelli di `Montagna.setTheme()`.
- **`UiDropdown`**: le frecce raggiungono anche le scelte `role="menuitemradio"`, che non chiudono il menu.
- **Feritoia**: in testata sta il marchio (`UiMarchio`) o il titolo di pagina; hanno la stessa altezza, quindi i campi non si spostano passando da un passaggio all'altro.
- **Firma della feritoia** (`.ui-feritoia-piede`): più piccola e più chiara, è una decorazione.
- **Form**: la guida «Come bilanciare Minimale ed EVA» li vuole minimali; EVA solo come accento quando serve.
- **`--ui-resto`**: il colore di ciò che manca nelle barre di ore e attese.
- **Colori forzati**: le icone dei bottoni pieni seguono il testo; prima sparivano sul fondo.

### 0.17.0 · 30 dicembre 2026

- **Nuovo `.ui-feritoia`** (`components/feritoia.css`): schermata di accesso buia con una fessura sulla montagna della stagione. Campi alla stessa altezza in tutte le schermate che la usano.
- **Passaggio** fuori ↔ dentro l'app: `data-ui-passaggio`, vedi «Inertia».
- **Campi compilati dal browser** (`:autofill`): tengono fondo e testo di Montagna.
- **`.ui-page-loader`**: si vede anche quando tutta la pagina è spenta; prima spariva con lei.

### 0.16.0 · 30 dicembre 2026

- **`.ui-gauge`**: rulli del contatore in numero fisso, con gli zeri davanti («09,0», «14,5»): bastano fino al doppio del massimo. Nuova opzione `decimals` / `data-decimals` per i rulli dei decimali (di serie 1, 2 per i quarti d'ora, 0 per i numeri interi). Un valore più preciso aggiunge un rullo e non viene mai arrotondato.
- **`UiSegBar`**: il valore accanto ha fino a due decimali; prima 7,25 diventava 7,3.

### 0.15.1 · 30 dicembre 2026

- **`.ui-segbar`**: quando cambia il valore il tubo resta fermo e si muove solo il liquido. Prima la scritta accanto cambiava larghezza e lo spingeva. `UiSegBar` lo fa da solo; in HTML si scrive il testo più lungo possibile in `data-posto` su `.ui-segbar-val`.

### 0.15.0 · 30 dicembre 2026

**Plancia si chiama Montagna.** Cambiano la cartella (`montagna/`), i file d'ingresso (`css/montagna.css`, `js/montagna.js`), l'alias `@montagna` e l'oggetto globale `Montagna`. Classi `ui-*`, attributi `data-ui-*` e variabili `--ui-*` restano uguali. Le voci qui sotto usano il vecchio nome.

### 0.14.0 · 30 dicembre 2026

**Strumenti veri**
- Ghiera, vetro, valvole, LED e tubo sono **foto di modelli 3D nostri** in `img/strumenti/`: si rifanno aprendo `genera.html` in un browser con scheda grafica. Il CSS mette sopra solo ciò che cambia. Le foto seguono giorno e notte con `--ui-foto-*`.
- **`.ui-gauge`**: valore esatto in un contatore a rulli (`.ui-gauge-val`) e massimo stampato sotto (`.ui-gauge-of`); ago a due facce. Misura di serie 200px.
- **`.ui-nixie`**: ogni tubo contiene dieci `<i style="--n">`, uno per cifra, al posto dell'svg.
- **`.ui-segbar`**: tubo di vetro con il liquido dentro, alto 16px. **`.ui-led`**: 18px compreso il portaled, senza più margine.

**Carattere**
- **DINish** (OFL) al posto di Oxanium per `--ui-font-display`, anche nei titoli incisi.

**Usura e stile EVA restano**
- `eva.css`, `wear.css`, `device.css` e `img/usura/` non escono più con la 1.0: diventano un gruppo stabile delle docs, con «Patina e usura» per prima.

### 0.13.0 · 30 dicembre 2026

**La montagna diventa lo stile di base**
- **`stagioni.css` è la palette di Plancia**, importata da `plancia.css`: quattro stagioni, ora anche di notte. La stagione si sceglie da sola con la data. Nuovi `Plancia.setStagione()`, `Plancia.stagioneDi()` (anche in Vue), bottoni `data-ui-stagione-set`.
- **Via l'arancio**: `--ui-primary` è l'inchiostro della stagione, `--ui-signal` e `--ui-success` la roccia scura, `--ui-warning` l'inchiostro. Resta un solo rosso. I nomi delle variabili non cambiano.
- **`tokens.css` diviso per tipo** in nove gruppi; accensione e spegnimento passano in `movimento.css`.
- **Nuove `--ui-lume`, `--ui-lume-core`, `--ui-lume-dim`**: la luce ambra degli strumenti. I visori passano da arancio ad ambra.

**Strumenti ridisegnati**
- **`.ui-gauge`**: quadrante tondo con ghiera, vetro, scala con i numeri veri e ago a lancia. Si disegna con `data-ui-gauge` o `UiGauge`; il vecchio markup a semicerchio non vale più.
- **`.ui-nixie` / `UiNixie`** al posto di `.ui-odometer` / `UiOdometer`: valvole con la cifra che cambia.
- **`.ui-segbar`**: colonna continua dentro un canale, senza lineette. In `UiSegBar` la prop `segments` non c'è più; nuove `mark` (tacca sopra il canale) e `unit`. Oltre il massimo diventa rossa da sola.
- **`.ui-led`**: diodo con ghiera, lente e luce attorno; spento mostra il suo colore. Nuova prop `on` in `UiLed`.

**Altro**
- **Tolta l'acqua**: `js/effects.js`, `UiWater`, `data-ui-water`, `.ui-water`.
- **Docs riordinate** in gruppi come Bootstrap, con le variabili per tipo e un'unica sezione «Strumenti».
- **Correzione**: i decimali attenuati (`.ui-num-dec`) sono più scuri, ora si leggono.

### 0.12.0 · 29 dicembre 2026

**Tema stagioni, filtro scelto**
- **Nuovo `css/stagioni.css`**, facoltativo e non importato da `plancia.css`: quattro stagioni con `data-ui-stagione="inverno | primavera | estate | autunno"` su `<html>`. Cambia colori, luce e ombra; forme e gesti restano gli stessi. Il primario prende l'inchiostro della stagione, il rosso resta uguale. Solo tema chiaro.
- **Nuovo `.ui-btn-ghost.is-active`**: il filtro o la vista scelta resta affondata.
- **Modalità di movimento**, scelta da chi usa l'app e salvata nel browser: completa (di serie), solo apertura, ferma. `Plancia.setMotion('full' | 'open' | 'off')`, bottoni `data-ui-motion-set`, `setMotion()` e `motionMode()` in Vue. I bottoni tengono il loro gesto in tutte e tre.
- **Correzione**: con `data-ui-wake="off"` `plancia.js` spegneva comunque ciò che era sotto la linea; ora la pagina resta tutta accesa.
- **Uso senza risveglio**: con `class="ui-woke" data-ui-wake="off"` su `<html>` la pagina è subito tutta visibile e i bottoni tengono il loro gesto.

### 0.11.1 · 23 dicembre 2026

**Bordi comuni negli elenchi**
- **Cambia**: in `.ui-list-aligned` la colonna azione sta prima della data (`main`, `act`, `date`, `amount`, `status`, in quest'ordine anche nel markup). Data, importo e stato hanno gli stessi bordi negli elenchi con e senza azione.
- **`.ui-label-hazard.is-compact`** sta su una riga sola, con l'icona accanto al testo.
- **Nuovo `.ui-btn-flush-end`** per i ghost in testa alle card: testo e freccia arrivano sul margine del contenuto.

### 0.11.0 · 23 dicembre 2026

**Vernice scheggiata a livelli, scocca dispositivo, risveglio pulito**
- **Usura rifatta**: al posto delle quattro macchie negli angoli, un'immagine a 9 sezioni che segue tutto il bordo a ogni misura (spigolo lucidato, metallo, ruggine solo nelle schegge profonde). Quattro livelli con `data-ui-worn="1…4"` e `<UiCard :worn="n">`. `.ui-worn-heavy` resta e vale 3.
- **Cambia**: `data-ui-wear` su un contenitore non consuma più le card al suo interno, serve `.ui-worn`.
- **Viti** in nicchia da 16px con rotazioni diverse; codici esagonale / taglio / croce invariati.
- **Nuovo `.ui-device`** (`components/device.css`): dispositivo a due materiali con visore, giunzione sagomata e tasti in nicchia (`.ui-device-key`, `.is-ptt`).
- **Testo inciso** leggibile: `--ui-engraved-floor` ora supera 3:1 su `--ui-bg` in chiaro e in scuro.
- **Barra a segmenti**: tono `is-success` e prop `show-value` su `UiSegBar`; il contatore `.ui-btn-badge` sta fuori dall'icona.
- **Risveglio**: bordi EVA di badge, bottoni, spie e tabelle, etichetta hazard, barre a segmenti e targhette non si vedono più prima della loro accensione allo scroll.


### 0.10.1 · 16 dicembre 2026

- Nuova classe `.ui-title-engraved` per titoli incisi con font display maiuscolo e lettere spaziate (`.18em`), da combinare con `.ui-engraved`. Regola nei «Regole di stile»: sempre `.ui-engraved.ui-title-engraved`; `ui-brand-word` solo per il wordmark della sidebar.

### 0.10.0 · 16 dicembre 2026

**Retrofuturismo analogico: font display, visori, strumenti, segnaletica e hardware**
- **Font display Oxanium** self-hosted in `plancia/fonts/` (`oxanium-latin-wght-normal.woff2` + `OFL.txt`, licenza SIL OFL 1.1), `@font-face` in `base.css`, token `--ui-font-display` (fallback `Eurostile`, `Bank Gothic`) e alias `--ui-font-eva`, utility `.ui-display`. Applicato ai timbri: `.ui-brand`, `.ui-brand-eva`, `.ui-sec-code`, `.ui-sec-index`.
- **Visori a fosfori** (`components/data.css`): `.ui-screen-green` (reticolo 12px), `.ui-screen-cyan`, cornice a gradini `.ui-screen.is-stepped`, riga di stato `.ui-screen-status` (`>>> … <<<`) e soft-key `.ui-screen-keys`.
- **Strumenti** (nuovo `components/instruments.css`): `.ui-gauge` (semicerchio con zona rossa `--redzone` e ago pilotato da `--value`), `.ui-odometer`, `.ui-segbar` (`is-warn` / `is-danger`), `.ui-led` (`is-on`, `is-ok/-warn/-danger/-signal`, `is-blink`). Componenti Vue `UiGauge`, `UiOdometer`, `UiSegBar`, `UiLed` con `role="meter"`/`role="img"`, `aria-valuenow/min/max` e valore numerico sempre visibile.
- **Segnaletica**: token `--ui-hazard-yellow` e `--ui-hazard-ink`, `.ui-label-hazard` (angoli tagliati a 45°, strisce sul solo bordo sinistro, `-title`, `-sub`, `-code`, variante `.is-danger`), `.ui-tag` e `.ui-badge-round`.
- **Hardware**: `.ui-chamfer`, `.ui-dataplate` (targhetta S/N), `.ui-group-frame` + `-title`, `.ui-module-id`, feritoie `.ui-vents` (`is-short`), `.ui-holes`, `.ui-grille`; viti codificate `.ui-bolts` (esagonale di default = fisso, `.is-slot` = sportello, `.is-cross` = servizio).
- **Comandi asimmetrici**: `.ui-btn-niche`, `.ui-btn-rec`, `.ui-btn-cluster`.
- **Moduli**: `.ui-module` + `.ui-satellite` (`is-tr` / `is-br`), giunzione sagomata `.ui-junction` (`is-flip`).
- Nuove sezioni «Strumenti analogici», «Segnaletica hazard» e «Hardware e raggruppamenti» in `docs/index.html`.

### 0.9.0 · 15 dicembre 2026

**Patina e usura industriale EVA (`data-ui-wear`)**
- Nuovo `plancia/css/wear.css` importato in `layer(ui.style)` e token dedicati in `tokens.css` (`--ui-wear-rust`, `--ui-wear-rust-deep`, `--ui-wear-metal`, `--ui-wear-grime`, `--ui-wear-edge`, `--ui-plate-*`), 100% opt-in e compatibili con tema chiaro/scuro (`light-dark()`), accensione/spegnimento (`--ui-ink`), `forced-colors` e stampa.
- Attributo ortogonale `data-ui-wear="subtle"` (uso quotidiano) e `"heavy"` (vissuto marcato): micro-grana opaca sulla scocca, sbeccature organiche di vernice/ruggine confinate sugli spigoli esterni delle card EVA (via `::after`, senza toccare `::before` né `overflow`), cornice e vetro LCD vissuti su `.ui-screen` e bordi lucidati sui tasti primari/soft; i campi form restano sempre puliti nel loro incasso senza bordi né ruggine.
- Nuove primitive hardware riutilizzabili: `.ui-bolts` (4 viti incassate agli angoli, prop `bolts` su `UiCard`), `.ui-worn` (prop `worn` su `UiCard`), `.ui-seam` (solco di giunzione tra pannelli), `.ui-plate` (`-rounded`, `-amber`, `-oxide`, `.is-tilted`) e `.ui-stamp` (timbro/serigrafia tecnica consumata).
- Nuovo toggle `[data-ui-wear-toggle]` e `Plancia.setWear('subtle' | 'heavy' | 'off')` in `plancia.js`, pulsante «Patina EVA» nella sidebar e nuova sezione «Patina e usura EVA» in `docs/index.html`.
- **Shell EVA e primitive di plancia**: aggiunta variante compatta da sidebar `.ui-brand-eva.is-sidebar` (collassa centrata sulla sola iniziale dentro `.ui-app.is-collapsed`), schermo LCD multi-segmento `.ui-screen.ui-screen-segments` (`.ui-screen-seg`, `.ui-screen-seg-extra` per slot opzionali), rifinitura tattile EVA per `.ui-nav-link`, `.ui-sidebar-user` e `.ui-sidebar-toggle` in `eva.css`, e primitiva `.ui-btn-badge` (`.is-danger` / `.is-signal`, contrasto AAA `#fff` su `--ui-danger-solid` con reset di `-webkit-text-fill-color` ereditato da `.ui-btn`).

### 0.8.0 · 15 dicembre 2026

**Tipografia EVA (`IBM Plex Sans` + `JetBrains Mono`)**
- Sostituito `Figtree` con **`IBM Plex Sans`** (`300, 400, 500, 600, 700`) in `--ui-font` su tutto Plancia (sia Minimale che EVA), mantenendo **`JetBrains Mono`** (`400, 500, 600`) per codici, telemetria e schermi LCD.
- Ritarato il tracking su `IBM Plex Sans`: `--ui-track-display: -.03em`, `--ui-track-heading: -.025em` (usato anche su `h1`/`h2`), `--ui-track-label: .11em`, `.ui-num` (`-.02em`) e `.ui-engraved` (`-.04em`).

### 0.7.1 · 15 dicembre 2026

**Correzioni e bilanciamento EVA**
- **`.ui-btn-ghost` in EVA**: invisibile a riposo, all'hover si rivela e clicca con lo stesso rilievo tattile del pulsante normale (`--ui-m-raise-soft` in hover, `--ui-m-inset` in `:active`, gradiente `--ui-surface-l1 → l2` + bordo `1px`).
- **Form bilanciati**: `data-ui-style="eva"` lascia senza riquadro le card standard dei form, i filtri `.ui-segmented` e i campi di inserimento (`input`, `select`, `textarea`, `checkbox`, `switch`, `range`, `file`, `combobox`), tenendo EVA su bottoni, badge, alert (stile **Visore incassato**), card `.is-alert`/`.ui-card-l1/l2/l3`, nav, tabelle e overlay. Aggiunto `data-ui-style="eva-full"` (e `data-ui-fields="eva"`) per rendere EVA anche riquadri, filtri e campi quando serve.
- **Visore incassato (`.ui-alert-visor`, `<UiAlert visor>`)**: nuova variante per alert a metà tra lo schermo strumentale (`.ui-screen`, invariato) e l'alert minimale — vetro retro-tinto soffuso sul colore semantico, micro-reticolo da `8px`, incasso luminoso interno e tacca sinistra `3px`. Attiva di serie sugli alert in `data-ui-style="eva"` e usabile anche da sola in modalità minimale.
- **Fix `.ui-switch` in `eva-full`**: il filo `1px` usa `box-shadow: inset 0 0 0 1px …` al posto di `border: 1px`, così il padding-box non si restringe e il pomello mantiene la posizione esatta (`0 px` di spostamento).
- **Linee guida**: aggiunta la sezione «Come bilanciare Minimale ed EVA» nel README e nei docs.

### 0.7.0 · 15 dicembre 2026

**Nuovo (convivenza piena tra Minimale di default e modalità EVA opt-in)**
- **Modalità `data-ui-style="eva"`** (`css/eva.css`, caricata nel nuovo sottolayer `ui.style` tra `ui.components` e `ui.utilities`): attivabile su `<html>` o su un singolo contenitore, estende la gerarchia a 3 livelli e la separazione superficie + bordo `1px` (leggibile anche a ombre disattivate) a tutti i componenti — card/superfici, bottoni (L1/L2/L3), input/select/textarea/checkbox/switch/range/file/segmented, combobox/datepicker, badge/chip/alert/toast/progress/popover, topbar/sidebar/nav attiva con tacca sinistra `3px`, tabs/pagination/dropdown/stepper, tabelle/telemetry/accordion/avatar e modal/offcanvas — senza alterare di un pixel il design minimale di default.
- **Toggle stile in JS**: attributo `data-ui-style-toggle` e metodo `Plancia.setStyle('eva' | 'minimal')` in `plancia.js`.
- **Documentazione (`docs/index.html`)**: pulsante «Stile EVA» nella barra laterale per commutare l'intera pagina docs dal vivo, più sezione «Stile: Minimale vs EVA» con confronto affiancato nella stessa vista.

### 0.6.5 · 15 dicembre 2026

**Nuovo (strettamente additivo: nessun default esistente modificato)**
- **Token superfici e bordi gerarchici**: `--ui-surface-l1`, `--ui-surface-l2`, `--ui-surface-l3` (sfondi leggermente distinti dal fondo pagina `--ui-bg`, legati a `--ui-depth` durante l'accensione), `--ui-surface-border`, `--ui-surface-border-l1` (bordi sottili `1px` leggibili anche senza ombre) e `--ui-card-accent-w` (`3px`).
- **Gerarchia card a 3 livelli** (`surfaces.css`, `<UiCard :level="1|2|3">`): `.ui-card-l1` (azione richiesta: rilievo pronunciato + bordo sinistro `3px` in arancio segnale `--ui-signal`), `.ui-card-l2` (stato operativo: rilievo leggero `--ui-raise-xs`, superficie distinta e bordo `1px`, nessun accento colore), `.ui-card-l3` (contesto/riepiloghi: sfondo ribassato + incasso leggero, mai ombra in rilievo, testo attenuato), più `.ui-card-surface` (superficie + bordo `1px` senza rilievo).
- **Testata di sezione EVA** (`layout.css`, `<UiSecHead eva code="01">`): `.ui-sec-head-eva` con `.ui-sec-code`, `.ui-label`, linea continua inline `.ui-sec-line` ed eventuale `.ui-sec-meta` a destra.
- **Dati numerici e liste allineate** (`data.css`): `.ui-metric` (etichetta sopra, valore grande tabellare `.ui-metric-val`, unità attenuata `.ui-metric-unit`, nota `.ui-metric-note`) e `.ui-list-aligned` (colonne verticalmente allineate `.ui-col-date`, `.ui-col-amount`, `.ui-col-status`, `.ui-col-act`, varianti `.is-no-act`/`.is-no-amount`).

### 0.6.4 · 14 dicembre 2026

**Nuovo**
- `.ui-screen.ui-screen-panel`: lo schermo LCD su più righe (riepiloghi, es. sidebar). Righe `.ui-screen-head` (spia ed etichetta a sinistra, dato a destra) e `.ui-screen-cells` (griglia, colonne da `--cols`, default 3) con celle `.ui-screen-cell` (`.ui-screen-cells.is-centered` per centrarle). Sul pannello `is-alert` fa solo lampeggiare la spia; i singoli valori scelgono `.ui-screen-val.is-alert` (segmento in negativo) o `.ui-screen-val.is-warn` (segmento bordato).

**Correzioni**
- Bottoni all'accensione in scuro: Chrome disegnava il testo di `color-mix(var(--_btn-fg) …)` col valore chiaro di `light-dark()` (primario bianco che a fine accensione scattava scuro). `--_btn-fg` ora è registrato come `<color>` (`@property` in `tokens.css`): si risolve sul bottone col tema giusto.
- Bottoni-link già visitati (`<a class="ui-btn">`, es. «+ Nuovo cliente»): durante l'accensione Chrome dipingeva `color` con il colore ereditato dalla pagina (bianco in scuro), anche con colore costante. Il colore finale del bottone passa ora da `--_btn-ink` (registrata `<color>`), applicata a `color`, `-webkit-text-fill-color` e allo `stroke` delle icone SVG `currentColor`; le varianti cambiano `--_btn-fg`, non `color`.
- Testo inciso più leggibile (`.ui-brand`, `.ui-mark`, `.ui-engraved`): il fondo dell'incisione ora è un tono sotto la superficie (nuovo `--ui-engraved-floor`) invece dello stesso colore, e scende con `--ui-depth`, quindi all'accensione emerge ancora senza fade. Luce dell'incisione in scuro da .16 a .26, ombra in chiaro da .48 a .58.

### 0.6.3 · 14 dicembre 2026

**Nuovo**
- `.ui-screen`: schermo strumento, LCD ambra retroilluminato dentro una cornice scura incassata. Inchiostro scuro per `.ui-screen-label`, `.ui-screen-val`, spia e sparkline (la traccia prende l'inchiostro, niente `--c`). Resa uguale in chiaro e in scuro: è una sorgente di luce. `.ui-screen.is-alert` inverte il valore (segmento in negativo) e fa lampeggiare la spia, ferma con movimento ridotto.
- `<UiBreadcrumb scramble :erasing>` e `<UiScramble>`: il breadcrumb si ritira al cambio sezione e si ricompone con la decodifica.

**Correzioni**
- All'apertura si accende subito tutto ciò che è visibile nella finestra iniziale; allo scroll solo ciò che sta sotto.
- `.ui-input-group.ui-input-sm` senza doppio padding; `.ui-telemetry-inline .ui-spark` a larghezza fissa.

### 0.6.2 · 14 dicembre 2026

**Nuovo**
- `.ui-dropdown-menu.is-up` (`<UiDropdown up>`): apertura del menu a tendina verso l'alto (es. footer sidebar).
- `.ui-sidebar-user`: trigger utente per il footer della sidebar (avatar, nome, ruolo, caret rotante e stato compresso `.ui-app.is-collapsed`).
- `.ui-telemetry-inline`: striscia compatta incassata di telemetria + sparkline per topbar e breadcrumbs.

**Correzioni**
- `docs/index.html`: aggiunta `.ui-sidebar-body` scrollabile nella sidebar sinistra della documentazione (con scrollbar sottile).

### 0.6.1 · 14 dicembre 2026

**Nuovo**
- `.ui-segmented-sm` (`<UiSegmented small>`): segmentato alto quanto `.ui-btn-sm` e `.ui-input-sm`, per le barre strumenti.
- `.ui-empty-sm` (`<UiEmpty small>`): stato vuoto compatto per card e pannelli, con spia da 44px e padding ridotto.

**Correzioni**
- `.ui-table th` allineato al centro: le intestazioni ordinabili (`.ui-sort`, alte 24px) e quelle semplici ora stanno sulla stessa linea.

### 0.6.0 · 14 dicembre 2026

Idee prese da Motion, anime.js, Bklit UI, Kokonut UI e unslop, riscritte senza dipendenze.

**Nuovo**
- Molla fisica in puro CSS: `--ui-spring` (curva `linear()` campionata da una molla con rigidità 170 e smorzamento 16) e `--ui-dur-spring`. `--ui-ease-back` ora punta alla molla: spunte e switch arrivano, superano di poco e si assestano.
- Sequenze: `data-ui-stagger` sul padre dà a ogni figlio `data-ui-reveal` l'indice `--ui-i` (max 12) e lo scarto `--ui-stagger` (60 ms); basta che entri il primo e partono tutti. In Vue: `v-reveal` sui figli e `:style="{ '--ui-i': i }"`.
- Sparkline: `data-ui-spark="62 70 66…"` (con `data-ui-spark-base` per la riga di obiettivo e `data-ui-spark-area="off"`) o `<UiSparkline :values :base color height>`. La traccia si disegna alla linea di accensione; colore da `--c`. `Plancia.sparkSVG(values, opts)` restituisce l'SVG.
- Decodifica da telemetria: `data-ui-scramble` o `<UiScramble text>` per codici e stati (caratteri che si fissano da sinistra, in JetBrains Mono). `Plancia.scramble(el)` la rilancia. Il testo vero resta in `aria-label`.
- Regole di stile: checklist anti-slop e regole per i grafici.

### 0.5.0 · 13 dicembre 2026

**Stile: strumentazione analogica EVA** (cambia l'aspetto di tutte le pagine)
- Palette calda: superfici pietra/avorio opaco in chiaro, basalto caldo in scuro; testi, linee, luci e ombre ritarate sulla scocca calda, contrasto AA confermato.
- Arancio segnale per l'azione primaria (`.ui-btn-primary`), il focus, le righe selezionate e la telemetria; la variante grafite resta `.ui-btn-dark`. `.ui-btn-danger.is-solid` diventa cremisi con tratteggio di sicurezza.
- Geometria più meccanica (raggi ridotti) e JetBrains Mono accanto a Figtree: va aggiunto al link dei font (vedi [Uso](#uso)).
- Rilievi più bassi, tesi e asciutti su bottoni e card; incassi più sottili su campi e superfici incassate; hover di `.ui-btn-ghost` più contenuto.

**Nuovo**
- Barre: `.ui-progress-hatch` (tratteggio tecnico per i residui, `.is-live` lo fa scorrere), `.ui-progress-ticks`, variante `.is-info`; in Vue `<UiProgress hatch ticks live>` e `variant="info"`.
- Barre e anelli (`.ui-ring`, arco netto senza sfumatura) si riempiono all'accensione e si svuotano allo spegnimento (`--ui-fill`).
- Tacche analogiche `.ui-range-ticks` e `.ui-kpi-scale` (`<UiKpi scale>`); spie incassate `.ui-dish.is-signal/-success/-warning/-danger/-info`.
- `.ui-badge-code`, `.ui-sec-index`, `.ui-num-dec` (decimali attenuati); toast semantici `.ui-toast-info/-success/-warning/-danger`.

**Correzioni**
- `.ui-segmented`: l'ombra non si taglia più tra voci adiacenti e al clic le voci non si spostano in orizzontale.

### 0.4.0 · 13 dicembre 2026

**Movimento**
- Prima la forma in `--ui-bg`, poi colore e testo: bottoni primari e pieni, badge, chip, switch accesi, segmented, tab, paginazione e campi salgono perla e prendono colore, filo e testo col dato (`--ui-ink`). Vale anche dentro le card: sfuma solo ciò che non ha forma propria, e i contenitori puri in mezzo li segna `markHosts()` (`data-ui-host`).
- Durante l'accensione anche le luci dei rilievi chiari e dei pomelli (`--ui-bg-raised*`, `--ui-orb*`) salgono con la profondità; a riposo restano i colori pieni.
- Linea di accensione allo scroll: su desktop (da 768px) sale dall'80% al 65% dall'alto, su mobile resta all'80%. A fondo pagina (entro 48px) si accende ciò che resta. Gli observer si ricostruiscono quando il viewport attraversa 768px.
- Contatori e reveal: dentro un contenitore spento partono col suo dato; già a schermo partono col dato della pagina (all'apertura e dopo ogni cambio di pagina) e fino ad allora mostrano il valore di partenza.

**Correzioni**
- Plugin Vue con pagina già disegnata dal server: ora segue l'accensione fino a `.ui-woke`; prima le regole dell'accensione restavano attive.
- Il primo frame di un conteggio non mostra più un numero negativo.

### 0.3.0 · 13 dicembre 2026

**Movimento: accensione e spegnimento** (prima «risveglio» e «addormentamento»; nel codice restano `wake` e `sleep`)
- Prima la forma, poi il dato: rilievi e incassi salgono, l'alert si stacca, poi compare il contenuto (`--ui-ink`). Spegnimento al contrario.
- Gesto del bottone ghost: curva `--ui-ease`, rilievo 0,4 s, circa 0,8 s in tutto (prima circa 1,5 s).
- Ombre: la sfocatura cresce in proporzione allo spostamento (niente più `sqrt(--ui-depth)`). A profondità piena nulla cambia.
- `plancia.js` tiene la pagina a filo finché DOM e font sono pronti (al massimo 1,2 s).
- Accensione allo scroll per tutti i componenti con rilievo: controlli dei form, alert, accordion, timeline, step, stati vuoti, calendario, tab, paginazione, avanzamento, anelli, quadranti, barre, badge, chip, avatar, marchi.
- Contrasto elevato di Windows: niente accensione, tutto acceso dal primo fotogramma.

**Overlay**
- Modal con velo sfocato (`--ui-backdrop-blur`, 6px; `--ui-backdrop` più leggero) e chiusura animata anche per `<dialog>`.
- Pannello laterale: esce dal lato da cui è entrato, più rapido dell'entrata; velo senza sfocatura.

**Correzioni**
- Su mobile le tabelle allargavano la pagina (`.ui-sr-only` nelle intestazioni): `.ui-table-wrap` ora contiene i suoi elementi.
- Etichette dei campi sotto lo schermo: non compaiono più a fine accensione per poi sparire allo scroll.

**Documentazione**
- README: sezione «Movimento: accensione e spegnimento» con principi, tempi, regole CSS/JS/HTML e checklist.
- Docs: sezione Movimento con pulsanti «Simula l'accensione» e «Simula lo spegnimento».

### 0.2

Versione precedente: superfici piatte con rilievo solo su `.is-alert`, hover che sale e clic che affonda, chip, alert e toast a filo, primo risveglio all'apertura e allo scroll.

