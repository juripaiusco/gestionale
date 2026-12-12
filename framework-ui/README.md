# framework-ui

Libreria di componenti in stile "acqua ferma", ricavata dalla landing Lentic: superfici grigio perla, rilievi neumorfici morbidi, Figtree leggero con tracking stretto, accenti quasi neri. È organizzata come Bootstrap 5: stessi componenti e stessi nomi semantici (`primary`, `success`, `danger`…), con il prefisso `ui-` per convivere con Tailwind nel gestionale.

CSS e JS puri, nessuna dipendenza e nessuna build: si usa nel gestionale (Laravel + Vite) come in qualsiasi altro progetto.

## Struttura

```
framework-ui/
├─ css/
│  ├─ framework-ui.css        punto d'ingresso: importa tutto dentro il layer CSS `ui`
│  ├─ tokens.css              variabili: colori, luce/ombra, tipografia, raggi, spazi, tema scuro
│  ├─ base.css                reboot dentro .ui-root, titoli, testo, etichette, numeri
│  ├─ layout.css              container, griglia 12 colonne, bento, stack, testata di sezione
│  ├─ utilities.css           utility minime + reveal / wordfill / reduced motion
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
│  ├─ framework-ui.js         comportamenti con attributi data-ui-* (dropdown, modal, tab, toast, combobox, date, conteggi…)
│  └─ effects.js              opzionale: superfici d'acqua in WebGL2 (data-ui-water)
├─ vue/
│  ├─ index.js                export di tutti i componenti + plugin app.use(FrameworkUI)
│  └─ components/             55 componenti Vue 3 (<script setup>), più useToast, useField, vReveal
└─ docs/index.html            documentazione con tutti i componenti, esempi e codice
```

Apri `docs/index.html` nel browser per vedere tutto: ogni esempio ha il suo "Mostra codice" e c'è il pulsante per il tema scuro.

## Uso

```html
<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@300..900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="framework-ui/css/framework-ui.css">

<body class="ui-root">
  <button class="ui-btn ui-btn-primary">Salva</button>
  <script src="framework-ui/js/framework-ui.js"></script>
  <script src="framework-ui/js/effects.js"></script> <!-- solo se usi data-ui-water -->
</body>
```

`.ui-root` attiva il reboot e la tipografia solo dove serve: si può mettere su `<body>` o su un singolo contenitore, così il resto dell'app non cambia.

### Layer

Tutto il framework vive nel layer CSS `ui` (sottolayer `ui.tokens`, `ui.base`, `ui.layout`, `ui.components`, `ui.utilities`). Le utility battono i componenti senza `!important` e qualsiasi CSS scritto fuori dai layer batte il framework: per personalizzare basta scrivere le regole normalmente.

### Nel gestionale (Vite + Tailwind 4)

La cartella è alla radice del repo, fuori da `laravel/`. In `resources/css/app.css`, **prima di ogni altro import**:

```css
@layer theme, base, ui, components, utilities;
@import '../../../framework-ui/css/framework-ui.css';
@import 'tailwindcss';
```

La prima riga fissa l'ordine dei layer: il preflight di Tailwind (`base`) sta sotto il framework, le utility di Tailwind sopra. Così `class="ui-btn ui-btn-primary mt-4"` funziona come ci si aspetta, senza `!important`.

e in `resources/js/app.js`:

```js
import '../../../framework-ui/js/framework-ui.js';
```

Dopo aver montato HTML dinamico (in Vue: `onMounted`) chiama `FrameworkUI.init(el)` per tab, drop zone, conteggi e reveal. Dropdown, modal, accordion e toast funzionano per delega e non hanno bisogno di init. Se Vite rifiuta il percorso fuori dalla root, aggiungi `server.fs.allow: ['..']` in `vite.config.js`.

## Componenti Vue

Stessi componenti, pronti per Vue 3 (nessuna dipendenza oltre a `vue`; Inertia è opzionale). Richiedono comunque il CSS del framework; `framework-ui.js` non serve.

```js
// resources/js/app.js
import FrameworkUI from '../../../framework-ui/vue/index.js';
createApp({ render: () => h(App, props) }).use(plugin).use(FrameworkUI).mount(el);
```

oppure import puntuale: `import { UiButton, UiTable } from '…/framework-ui/vue';`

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
| Azioni | `UiButton` (variant, size, icon, block, solid, loading, dish, arrow, href) · `UiClose` |
| Form | `UiField` (label, help, error: collega id e aria) · `UiInput` (slot `#prefix` `#suffix`) · `UiTextarea` · `UiSelect` · `UiCombobox` (multiple, creatable, evento `create`/`search`) · `UiDatepicker` (v-model ISO, min, max) · `UiCheckbox` (anche `radio` e array) · `UiSwitch` · `UiRange` · `UiFileDrop` · `UiSegmented` |
| Superfici | `UiCard` (label, index, caption, art, slot `#foot`) · `UiSecHead` |
| Feedback | `UiBadge` · `UiChip` · `UiAlert` · `UiToasts` + `useToast()` · `UiProgress` · `UiRing` · `UiSpinner` · `UiSkeleton` · `UiEmpty` · `UiTooltip` |
| Navigazione | `UiTopbar` · `UiBrand` · `UiStatus` · `UiMenu` · `UiVr` · `UiSidebar` · `UiNavGroup` · `UiNavLink` · `UiBreadcrumb` · `UiPagination` · `UiTabs` · `UiSteps` · `UiDropdown` + `UiDropdownItem` + `UiDropdownDivider` |
| Overlay | `UiModal` (su `<dialog>`) · `UiOffcanvas` |
| Dati | `UiTable` (ordinamento controllato, celle con slot `#cell-<chiave>`) · `UiStats` · `UiKpi` · `UiCountUp` · `UiDial` · `UiTiles` · `UiBars` · `UiTimeline` · `UiAccordion` + `UiAccordionItem` · `UiAvatar` |
| Effetti | `UiWater` (WebGL) · `UiWordFill` · direttiva `v-reveal` |

Link con Inertia: `UiBrand`, `UiMenu`, `UiNavLink`, `UiBreadcrumb` e `UiDropdownItem` accettano `:as="Link"`. I componenti sono SSR-safe: tutto ciò che tocca il browser parte in `onMounted`.

## Componenti (equivalenti Bootstrap)

| Bootstrap | framework-ui |
|---|---|
| `.btn .btn-primary` / `-secondary` / `-outline-*` / `-link` | `.ui-btn .ui-btn-primary` / `-soft` / `-outline` / `-ghost` / `-link`; semantici `-success -warning -danger -info` (`.is-solid` per i pieni) |
| `.btn-sm .btn-lg` · `.btn-close` | `.ui-btn-sm .ui-btn-lg .ui-btn-block .ui-btn-icon .ui-btn-xl` · `.ui-close` |
| `.form-control .form-select .form-label .form-text` | `.ui-input .ui-select .ui-textarea .ui-form-label .ui-help` |
| `.input-group` · `.form-check` · `.form-switch` · `.form-range` | `.ui-input-group` · `.ui-check` (+`.ui-check-radio`) · `.ui-switch` (+`-lg`) · `.ui-range` |
| `.is-invalid .invalid-feedback` | `.is-invalid .is-valid .ui-feedback` |
| `.btn-group` (toggle) / nav-pills | `.ui-segmented` |
| `.card .card-header/.card-body/.card-footer` | `.ui-card .ui-card-head .ui-card-body .ui-card-art .ui-card-foot .ui-card-caption` |
| `.list-group` | `.ui-list` (+`.ui-list-inset`) |
| `.badge` | `.ui-badge` + `-primary -info -success -warning -danger -soft -inset -dot -code` · `.ui-chip` |
| `.alert` | `.ui-alert` + `-info -success -warning -danger` (+`.ui-alert-solid`) |
| `.toast` | `FrameworkUI.toast('testo', {variant:'dark'})` |
| `.progress` · `.spinner-border` · `.placeholder` | `.ui-progress` + `.ui-ring` · `.ui-spinner` + `.ui-drop-loader` · `.ui-skeleton` |
| `.tooltip` / `.popover` | `data-ui-tip="…"` · `.ui-popover` |
| `.navbar` | `.ui-topbar` con `.ui-brand .ui-status .ui-menu .ui-vr` |
| `.nav-tabs` | `.ui-tabs .ui-tab` + `data-ui-tabs` |
| `.breadcrumb` · `.pagination` | `.ui-breadcrumb` · `.ui-pagination .ui-page` |
| `.dropdown` | `.ui-dropdown .ui-dropdown-menu .ui-dropdown-item` + `data-ui-toggle="dropdown"` |
| `.modal` · `.offcanvas` | `.ui-modal` (meglio su `<dialog>`) · `.ui-offcanvas` + `data-ui-toggle` / `data-ui-dismiss` |
| `.accordion` | `.ui-accordion` con `<details class="ui-accordion-item">` + `<summary class="ui-accordion-head">`; stesso `name` = una voce aperta alla volta (nativo, senza JS) |
| combobox (v6) | `<select data-ui-combobox [multiple] [data-ui-creatable]>` · Vue `UiCombobox` |
| datepicker (v6) | `<input data-ui-datepicker value="2026-12-24" [min] [max]>` · Vue `UiDatepicker` (v-model ISO) |
| `.table .table-hover` | `.ui-table .ui-table-hover` (+`-sm`, `-inset`, `.ui-sort`, `.is-num`) |
| `.container .row .col-md-6` | `.ui-container .ui-row .ui-col-md-6` (+`.ui-bento`, `.ui-stack`, `.ui-cluster`, `.ui-split`) |

Componenti nuovi, presi dalla landing: `.ui-sec-head` (linea + etichette), `.ui-label`, `.ui-display` + `.ui-dim`, `.ui-stats .ui-stat-row .ui-stat-value`, `.ui-kpi`, `.ui-dial` (quadrante ad anelli), `.ui-tiles .ui-tile` (tessere on/off), `.ui-bars .ui-bar` (barre baseline), `.ui-timeline`, `.ui-steps`, `.ui-avatar`, `.ui-empty`, `.ui-pill-panel`, `.ui-logos`, `.ui-engraved`, `.ui-dish`, `.ui-orb`, `.ui-mark`.

## Attributi JS

| Attributo | Effetto |
|---|---|
| `data-ui-toggle="dropdown"` | apre il `.ui-dropdown` padre (frecce ↑↓, Esc per chiudere) |
| `data-ui-toggle="modal\|offcanvas"` + `data-ui-target="#id"` | apre il pannello |
| `data-ui-dismiss="modal\|offcanvas\|alert\|toast"` | chiude il contenitore |
| `data-ui-tabs` su `.ui-tabs` / `.ui-segmented` | tab con `data-ui-target` sui pannelli |
| `select[data-ui-combobox]` (`multiple`, `data-ui-creatable`, `data-ui-placeholder`, `data-meta` sulle option) | ricerca con selezione singola/multipla e valori nuovi; il `<select>` resta nel form ed è sempre aggiornato (evento `ui:create` per i valori nuovi) |
| `input[data-ui-datepicker]` (`min`, `max` in ISO) | calendario italiano; l'input originale resta nel form con la data ISO, l'utente vede e digita gg/mm/aaaa |
| `data-ui-pressable` su `.ui-tile` | interruttore (aria-pressed) |
| `data-ui-count="1380"` (`data-ui-from`, `data-ui-dec`) | conta quando entra in vista, formattato in italiano |
| `data-ui-reveal` | entra in dissolvenza |
| `data-ui-wordfill` (`data-ui-dim="8"`) | le parole si colorano scorrendo |
| `data-ui-theme-toggle` | alterna chiaro/scuro e lo ricorda |
| `data-ui-water="ripple\|liquid"` (`data-cx`, `data-cy`, `data-scale`) | effetto acqua WebGL (`effects.js`) |

API: `FrameworkUI.init(root)`, `.toast(msg, opts)`, `.open(el)`, `.close(el)`, `.count(el)`, `.setTheme('dark'|'light'|null)`, `.water(canvas, opts)`.

## Temi

Tutto passa dalle variabili di `tokens.css`. Il tema scuro segue il dispositivo; per forzarlo usa `data-ui-theme="dark"` o `"light"` su `<html>`. Per un brand diverso basta ridefinire `--ui-bg`, `--ui-surface-ink`, `--ui-accent` e le coppie `--ui-*-bg / --ui-*-fg`.

## Regole di stile

- Profondità con luce e ombra, non con bordi: campi e tracce **incassati**, azioni e card **in rilievo**.
- Un solo elemento scuro per area: il bottone primario.
- Colori semantici nel testo o in tinte chiare, mai pieni salvo conferme distruttive (`.is-solid`).
- Titoli leggeri (300) con tracking negativo; etichette maiuscole 10.5px spaziate; numeri sempre tabulari.
- Movimento lento e con una causa; tutto rispetta `prefers-reduced-motion`.
