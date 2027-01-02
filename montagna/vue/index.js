/**
 * Montagna 0.21.0 · componenti Vue 3 (<script setup>, nessuna dipendenza oltre a vue).
 * Uso puntuale:  import { UiButton, UiCard } from '…/montagna/vue';
 * Uso globale:   app.use(Montagna)  → registra tutti i componenti e la direttiva v-reveal.
 */
import UiAccordion from './components/UiAccordion.vue';
import UiAccordionItem from './components/UiAccordionItem.vue';
import UiAlert from './components/UiAlert.vue';
import UiAmount from './components/UiAmount.vue';
import UiAvatar from './components/UiAvatar.vue';
import UiBadge from './components/UiBadge.vue';
import UiBars from './components/UiBars.vue';
import UiBrand from './components/UiBrand.vue';
import UiBreadcrumb from './components/UiBreadcrumb.vue';
import UiButton from './components/UiButton.vue';
import UiCard from './components/UiCard.vue';
import UiCheckbox from './components/UiCheckbox.vue';
import UiChip from './components/UiChip.vue';
import UiClose from './components/UiClose.vue';
import UiCombobox from './components/UiCombobox.vue';
import UiCountUp from './components/UiCountUp.vue';
import UiScramble from './components/UiScramble.vue';
import UiSparkline from './components/UiSparkline.vue';
import UiDatepicker from './components/UiDatepicker.vue';
import UiDial from './components/UiDial.vue';
import UiDropdown from './components/UiDropdown.vue';
import UiDropdownDivider from './components/UiDropdownDivider.vue';
import UiDropdownItem from './components/UiDropdownItem.vue';
import UiEmpty from './components/UiEmpty.vue';
import UiField from './components/UiField.vue';
import UiFileDrop from './components/UiFileDrop.vue';
import UiGauge from './components/UiGauge.vue';
import UiInput from './components/UiInput.vue';
import UiKpi from './components/UiKpi.vue';
import UiLed from './components/UiLed.vue';
import UiMarchio from './components/UiMarchio.vue';
import UiMenu from './components/UiMenu.vue';
import UiModal from './components/UiModal.vue';
import UiNavGroup from './components/UiNavGroup.vue';
import UiNavLink from './components/UiNavLink.vue';
import UiNixie from './components/UiNixie.vue';
import UiOffcanvas from './components/UiOffcanvas.vue';
import UiOrizzonte from './components/UiOrizzonte.vue';
import UiPageLoader from './components/UiPageLoader.vue';
import UiPagination from './components/UiPagination.vue';
import UiProgress from './components/UiProgress.vue';
import UiRange from './components/UiRange.vue';
import UiRing from './components/UiRing.vue';
import UiSecHead from './components/UiSecHead.vue';
import UiSegBar from './components/UiSegBar.vue';
import UiSegmented from './components/UiSegmented.vue';
import UiSelect from './components/UiSelect.vue';
import UiSidebar from './components/UiSidebar.vue';
import UiSkeleton from './components/UiSkeleton.vue';
import UiSpinner from './components/UiSpinner.vue';
import UiStats from './components/UiStats.vue';
import UiStatus from './components/UiStatus.vue';
import UiSteps from './components/UiSteps.vue';
import UiSwitch from './components/UiSwitch.vue';
import UiTable from './components/UiTable.vue';
import UiTabs from './components/UiTabs.vue';
import UiTextarea from './components/UiTextarea.vue';
import UiTiles from './components/UiTiles.vue';
import UiTimeline from './components/UiTimeline.vue';
import UiToasts from './components/UiToasts.vue';
import UiTooltip from './components/UiTooltip.vue';
import UiTopbar from './components/UiTopbar.vue';
import UiVr from './components/UiVr.vue';
import UiWordFill from './components/UiWordFill.vue';
import { useToast } from './components/useToast.js';
import { setStagione, stagioneDi } from './components/useStagione.js';
import { setTheme, tema } from './components/useTema.js';
import { profilo } from './components/orizzonte.js';
import { useField } from './components/useField.js';
import { vFocusWake } from './components/vFocusWake.js';
import { vReveal } from './components/vReveal.js';
import { fallAsleep as sleep, holdBelow, holdInk, listenInertia, motionMode, releaseSplash, setMotion, waiting, waitForSleep, waitLoader, wake, watchWake, whenWoke, withInertiaSleep } from './components/useMotion.js';

export {
    UiAccordion,
    UiAccordionItem,
    UiAlert,
    UiAmount,
    UiAvatar,
    UiBadge,
    UiBars,
    UiBrand,
    UiBreadcrumb,
    UiButton,
    UiCard,
    UiCheckbox,
    UiChip,
    UiClose,
    UiCombobox,
    UiCountUp,
    UiScramble,
    UiSparkline,
    UiDatepicker,
    UiDial,
    UiDropdown,
    UiDropdownDivider,
    UiDropdownItem,
    UiEmpty,
    UiField,
    UiFileDrop,
    UiGauge,
    UiInput,
    UiKpi,
    UiLed,
    UiMarchio,
    UiMenu,
    UiModal,
    UiNavGroup,
    UiNavLink,
    UiNixie,
    UiOffcanvas,
    UiOrizzonte,
    UiPageLoader,
    UiPagination,
    UiProgress,
    UiRange,
    UiRing,
    UiSecHead,
    UiSegBar,
    UiSegmented,
    UiSelect,
    UiSidebar,
    UiSkeleton,
    UiSpinner,
    UiStats,
    UiStatus,
    UiSteps,
    UiSwitch,
    UiTable,
    UiTabs,
    UiTextarea,
    UiTiles,
    UiTimeline,
    UiToasts,
    UiTooltip,
    UiTopbar,
    UiVr,
    UiWordFill,
    useToast,
    useField,
    vFocusWake,
    vReveal,
    motionMode,
    releaseSplash,
    setMotion,
    setStagione,
    setTheme,
    profilo,
    stagioneDi,
    tema,
    sleep,
    waiting,
    waitForSleep,
    waitLoader,
    wake,
    whenWoke,
    withInertiaSleep,
};

export const version = '0.21.0';

export default {
    version,
    install(app) {
        // con Inertia il contenuto arriva al mount, dopo che il CSS ha già avviato il risveglio:
        // si riparte dal piatto al primo frame dopo il render, così si vede tutto.
        // Se la pagina arriva già disegnata dal server (SSR), il risveglio è già partito
        // sul contenuto: ripartire lo farebbe ricadere piatto, quindi si lascia correre.
        if (typeof document !== 'undefined') {
            if (document.documentElement.dataset.uiWake === 'manual') {
                holdInk();
            } else if (!document.body?.querySelector('[class*="ui-"]')) {
                holdInk(); // contatori e reveal montati adesso aspettano il dato di questo risveglio
                requestAnimationFrame(wake);
            } else {
                // il risveglio in corso va comunque seguito: senza watchWake() :root non arriverebbe mai a .ui-woke
                holdInk();
                requestAnimationFrame(() => {
                    watchWake();
                    holdBelow();
                });
            }
        }
        listenInertia();
        app.component('UiAccordion', UiAccordion);
        app.component('UiAccordionItem', UiAccordionItem);
        app.component('UiAlert', UiAlert);
        app.component('UiAmount', UiAmount);
        app.component('UiAvatar', UiAvatar);
        app.component('UiBadge', UiBadge);
        app.component('UiBars', UiBars);
        app.component('UiBrand', UiBrand);
        app.component('UiBreadcrumb', UiBreadcrumb);
        app.component('UiButton', UiButton);
        app.component('UiCard', UiCard);
        app.component('UiCheckbox', UiCheckbox);
        app.component('UiChip', UiChip);
        app.component('UiClose', UiClose);
        app.component('UiCombobox', UiCombobox);
        app.component('UiCountUp', UiCountUp);
        app.component('UiScramble', UiScramble);
        app.component('UiSparkline', UiSparkline);
        app.component('UiDatepicker', UiDatepicker);
        app.component('UiDial', UiDial);
        app.component('UiDropdown', UiDropdown);
        app.component('UiDropdownDivider', UiDropdownDivider);
        app.component('UiDropdownItem', UiDropdownItem);
        app.component('UiEmpty', UiEmpty);
        app.component('UiField', UiField);
        app.component('UiFileDrop', UiFileDrop);
        app.component('UiGauge', UiGauge);
        app.component('UiInput', UiInput);
        app.component('UiKpi', UiKpi);
        app.component('UiLed', UiLed);
        app.component('UiMarchio', UiMarchio);
        app.component('UiMenu', UiMenu);
        app.component('UiModal', UiModal);
        app.component('UiNavGroup', UiNavGroup);
        app.component('UiNavLink', UiNavLink);
        app.component('UiNixie', UiNixie);
        app.component('UiOffcanvas', UiOffcanvas);
        app.component('UiOrizzonte', UiOrizzonte);
        app.component('UiPageLoader', UiPageLoader);
        app.component('UiPagination', UiPagination);
        app.component('UiProgress', UiProgress);
        app.component('UiRange', UiRange);
        app.component('UiRing', UiRing);
        app.component('UiSecHead', UiSecHead);
        app.component('UiSegBar', UiSegBar);
        app.component('UiSegmented', UiSegmented);
        app.component('UiSelect', UiSelect);
        app.component('UiSidebar', UiSidebar);
        app.component('UiSkeleton', UiSkeleton);
        app.component('UiSpinner', UiSpinner);
        app.component('UiStats', UiStats);
        app.component('UiStatus', UiStatus);
        app.component('UiSteps', UiSteps);
        app.component('UiSwitch', UiSwitch);
        app.component('UiTable', UiTable);
        app.component('UiTabs', UiTabs);
        app.component('UiTextarea', UiTextarea);
        app.component('UiTiles', UiTiles);
        app.component('UiTimeline', UiTimeline);
        app.component('UiToasts', UiToasts);
        app.component('UiTooltip', UiTooltip);
        app.component('UiTopbar', UiTopbar);
        app.component('UiVr', UiVr);
        app.component('UiWordFill', UiWordFill);
        app.directive('focus-wake', vFocusWake);
        app.directive('reveal', vReveal);
    },
};
