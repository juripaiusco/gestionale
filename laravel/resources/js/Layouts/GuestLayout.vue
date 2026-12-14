<script setup>
import { releaseSplash } from '@plancia/vue';
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';

const props = defineProps({
    title: { type: String, default: 'Area riservata' },
    code: { type: String, default: 'AUTH // 01' },
    telemetryStatus: { type: String, default: 'Nodo IT-01 · Auth pronto' },
    fault: { type: Boolean, default: false },
    faultKey: { type: Number, default: 0 },
    faultCode: { type: String, default: 'AUTH // ERR' },
    faultStatus: { type: String, default: 'Accesso negato · Verifica credenziali' },
});

const SPARK_VALUES = [19, 16, 18, 15, 21, 14, 16, 13, 15, 12, 14, 11, 13, 12];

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
    <div class="auth-shell ui-root">
        <main class="auth-card ui-card ui-card-outline" :class="{ 'is-fault': fault, 'is-fault-jolt': jolting }">
            <header class="auth-gate">
                <div class="ui-hazard ui-hazard-xs is-muted" aria-hidden="true" />
                <div class="auth-gate-head">
                    <span class="auth-gate-flag">
                        <span class="ui-dish" :class="fault ? 'is-danger' : 'is-signal'" aria-hidden="true" />
                        <h1 class="ui-label"><UiScramble :text="title" /></h1>
                    </span>
                    <span class="ui-sec-index" :class="{ 'ui-text-danger': fault }">
                        <UiScramble :text="fault ? faultCode : code" />
                    </span>
                </div>
            </header>

            <slot />

            <aside class="ui-telemetry ui-telemetry-quiet" aria-label="Telemetria di connessione">
                <div class="ui-telemetry-row">
                    <span class="ui-telemetry-id">
                        <span class="ui-dish" :class="fault ? 'is-danger' : 'is-signal'" aria-hidden="true" />
                        <UiScramble text="TLS 1.3 · Canale cifrato" />
                    </span>
                    <span class="ui-telemetry-val ui-num"><UiCountUp :value="latencyMs" :from="44" /> ms</span>
                </div>

                <div class="ui-telemetry-spark">
                    <UiSparkline :values="SPARK_VALUES" :base="15" :color="fault ? 'var(--ui-danger)' : null" />
                </div>

                <div class="ui-telemetry-row ui-telemetry-foot">
                    <UiScramble :text="fault ? faultStatus : telemetryStatus" />
                    <span class="ui-num">{{ utcClock }}</span>
                </div>
            </aside>
        </main>

        <footer class="auth-credit">Paiusco Studio</footer>
        <UiPageLoader />
    </div>
</template>
