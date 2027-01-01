<script setup>
import { usePage } from '@inertiajs/vue3';
import { releaseSplash } from '@montagna/vue';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';

// Feritoia (Montagna .ui-feritoia). Lo stato compare solo quando c'è qualcosa da dire:
// verifica in corso, esito, Maiusc attivo. Mai avvisi tra titolo e campi: li sposterebbero.
const props = defineProps({
    title: { type: String, default: '' }, // senza, il titolo della pagina è il marchio
    busy: { type: Boolean, default: false },
    fault: { type: Boolean, default: false },
    faultHint: { type: String, default: 'Email o password non corrette' },
    done: { type: String, default: '' },
});

const page = usePage();
const appName = import.meta.env.VITE_APP_NAME || 'Gestionale';
const appVersion = computed(() => page.props.app?.version);
const capsLock = ref(false);

const isFault = computed(() => props.fault && !props.busy);
const status = computed(() => {
    if (props.busy) {
        return 'Verifica in corso';
    }
    return capsLock.value ? 'Maiusc attivo' : props.done;
});

function onKey(e) {
    capsLock.value = Boolean(e.getModifierState?.('CapsLock'));
}

// La barra del browser prende il buio di questa pagina: il primo theme-color vince su quelli dell'app.
let themeColor = null;

function darkenBrowserBar() {
    themeColor = document.getElementById('ui-theme-color-accesso') ?? document.createElement('meta');
    themeColor.id = 'ui-theme-color-accesso';
    themeColor.name = 'theme-color';
    themeColor.content = getComputedStyle(document.documentElement).backgroundColor;
    document.head.prepend(themeColor);
}

onMounted(() => {
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);
    darkenBrowserBar();
    releaseSplash('#ui-app-splash', { minMs: 900 });
});

onBeforeUnmount(() => {
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('keyup', onKey);
    themeColor?.remove();
});
</script>

<template>
    <main class="ui-root ui-feritoia">
        <div class="ui-feritoia-dentro" data-ui-theme="dark">
            <UiMarchio :as="title ? 'div' : 'h1'" class="ui-feritoia-marchio" :name="appName" />
            <div class="ui-feritoia-telaio ui-card ui-worn" data-ui-worn="2" aria-hidden="true" />

            <header class="ui-feritoia-testa">
                <h1 v-if="title" class="ui-page-title">{{ title }}</h1>
                <p v-if="isFault" class="ui-feritoia-stato is-fault" role="alert">{{ faultHint }}</p>
                <p v-else class="ui-feritoia-stato" :class="{ 'is-done': done && status === done }" role="status">{{ status }}</p>
            </header>

            <slot />

            <footer class="ui-feritoia-piede">Paiusco Studio - {{ appName }}<template v-if="appVersion"> V.{{ appVersion }}</template></footer>
        </div>

        <!-- cime della stagione: catena lontana, catena vicina, cima, neve -->
        <div class="ui-feritoia-fuori" aria-hidden="true">
            <svg viewBox="-800 0 4000 130" preserveAspectRatio="none">
                <path fill="var(--ui-roccia-lontana)" d="M-900,130L-923,92L-831,62L-738,97L-646,61L-554,98L-462,69L-369,98L-277,60L-185,103L-92,73L0,101L92,59L185,97L277,54L369,98L462,59L554,91L646,70L738,98L831,56L923,93L1015,67L1108,94L1200,55L1292,98L1385,72L1477,96L1569,54L1661,91L1754,58L1846,102L1938,67L2031,102L2123,72L2215,96L2308,60L2400,95L2492,59L2584,103L2677,73L2769,93L2861,72L2954,92L3046,55L3138,101L3231,72L3300,130Z" />
                <path fill="var(--ui-roccia)" d="M-900,130L-918,100L-847,120L-777,99L-706,121L-635,105L-565,125L-494,104L-424,124L-353,90L-282,126L-212,97L-141,123L-71,93L0,119L71,92L141,124L212,100L282,125L353,93L424,120L494,98L565,126L635,97L706,128L777,98L847,125L918,98L988,119L1059,104L1130,126L1200,103L1271,120L1341,94L1412,121L1483,97L1553,119L1624,89L1694,121L1765,86L1836,123L1906,101L1977,127L2047,90L2118,126L2189,87L2259,124L2330,91L2400,127L2471,104L2542,126L2612,87L2683,127L2753,93L2824,122L2895,95L2965,124L3036,95L3106,120L3177,92L3248,127L3300,130Z" />
                <path fill="var(--ui-roccia-scura)" d="M1151,130L1186,96L1206,99L1290,18L1332,62L1370,104L1390,101L1417,130Z" />
                <path fill="var(--ui-neve)" d="M1290,18L1249,58L1262,55L1272,70L1286,57L1301,75L1314,60L1331,61Z" />
            </svg>
        </div>

        <UiPageLoader />
    </main>
</template>
