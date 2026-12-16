<script setup>
import { usePage } from '@inertiajs/vue3';
import { releaseSplash } from '@plancia/vue';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';

const props = defineProps({
    title: { type: String, default: 'Area riservata' },
    code: { type: String, default: 'AUTH // 01' },
    telemetryStatus: { type: String, default: 'Nodo IT-01 · Auth pronto' },
    fault: { type: Boolean, default: false },
    faultKey: { type: Number, default: 0 },
    faultCode: { type: String, default: 'AUTH // ERR' },
    faultStatus: { type: String, default: 'Accesso negato · Verifica credenziali' },
});

const page = usePage();
const appVersion = computed(() => page.props.app?.version);
const utcClock = ref('--:--:-- UTC');
const latencyMs = ref(12);
const jolting = ref(false);
let clockTimer = null;
let joltTimer = null;

function updateClock() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    utcClock.value = `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())} UTC`;
}

function resolveLatency() {
    const nav = performance?.getEntriesByType?.('navigation')?.[0];
    if (nav && nav.responseStart > 0 && nav.requestStart >= 0) {
        const ms = Math.round(nav.responseStart - nav.requestStart);
        if (ms >= 4 && ms <= 250) {
            return ms;
        }
    }
    return 12;
}

watch(() => props.faultKey, (key) => {
    if (!key) {
        return;
    }
    clearTimeout(joltTimer);
    jolting.value = false;
    requestAnimationFrame(() => {
        jolting.value = true;
        joltTimer = setTimeout(() => {
            jolting.value = false;
        }, 360);
    });
});

onMounted(() => {
    latencyMs.value = resolveLatency();
    updateClock();
    clockTimer = setInterval(updateClock, 1000);
    releaseSplash('#ui-app-splash', { minMs: 900 });
});

onBeforeUnmount(() => {
    if (clockTimer) {
        clearInterval(clockTimer);
    }
    clearTimeout(joltTimer);
});
</script>

<template>
    <div class="auth-shell ui-root" data-ui-style="eva" data-ui-wear="subtle">
        <div class="auth-stage">
            <div class="ui-brand-eva is-split">
                <span class="ui-engraved" aria-hidden="true">GESTIONALE</span>
                <span class="ui-cluster">
                    <UiLed :state="fault ? 'danger' : 'ok'" label="Sistema operativo" />
                    <span class="ui-stack ui-gap-1 ui-items-end">
                        <span class="ui-vents is-short" aria-hidden="true" />
                        <span v-if="appVersion" class="ui-brand-eva-meta ui-engraved ui-num" aria-hidden="true">// v{{ appVersion }}</span>
                    </span>
                </span>
            </div>

            <main class="auth-card ui-card ui-card-l2 ui-bolts" :class="{ 'is-fault': fault, 'is-fault-jolt': jolting }">
                <header class="auth-gate">
                    <div class="ui-sec-head-eva">
                        <span class="ui-dish" :class="fault ? 'is-danger' : 'is-signal'" aria-hidden="true" />
                        <h1 class="ui-label"><UiScramble :text="title" /></h1>
                        <span class="ui-sec-line" aria-hidden="true" />
                        <span class="ui-sec-code" :class="{ 'ui-text-danger': fault }">
                            <UiScramble :text="fault ? faultCode : code" />
                        </span>
                    </div>
                </header>

                <div class="ui-junction" aria-hidden="true"></div>

                <slot />

                <aside class="ui-screen ui-screen-bar is-stepped" :class="{ 'is-alert': fault }" aria-label="Telemetria di connessione">
                    <div class="ui-screen-stack">
                        <span class="ui-screen-row">
                            <span class="ui-dish" aria-hidden="true" />
                            <span class="ui-screen-label"><UiScramble text="TLS 1.3 · Canale cifrato" /></span>
                        </span>
                        <span class="ui-screen-meta"><UiScramble :text="fault ? faultStatus : telemetryStatus" /></span>
                    </div>

                    <div class="ui-screen-stack is-end">
                        <span class="ui-screen-val ui-num"><UiCountUp :value="latencyMs" :from="44" /> ms</span>
                        <span class="ui-screen-meta ui-num">{{ utcClock }}</span>
                    </div>
                    <span class="ui-screen-status">{{ fault ? 'FAULT' : 'READY' }}</span>
                </aside>
            </main>
        </div>

        <footer class="auth-credit">Paiusco Studio</footer>
        <UiPageLoader />
    </div>
</template>
