<script setup>
import { releaseSplash } from '@plancia/vue';
import { onBeforeUnmount, onMounted, ref } from 'vue';

defineProps({
    title: { type: String, default: 'Area riservata' },
    code: { type: String, default: 'AUTH // 01' },
    telemetryStatus: { type: String, default: 'Nodo IT-01 · Auth pronto' },
});

const SPARK_VALUES = [19, 16, 18, 15, 21, 14, 16, 13, 15, 12, 14, 11, 13, 12];

const utcClock = ref('--:--:-- UTC');
const latencyMs = ref(12);
let clockTimer = null;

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
});
</script>

<template>
    <div class="auth-shell ui-root">
        <main class="auth-card ui-card ui-card-outline">
            <header class="auth-gate">
                <div class="ui-hazard ui-hazard-xs is-muted" aria-hidden="true" />
                <div class="auth-gate-head">
                    <span class="auth-gate-flag">
                        <span class="ui-dish is-signal" aria-hidden="true" />
                        <h1 class="ui-label"><UiScramble :text="title" /></h1>
                    </span>
                    <span class="ui-sec-index"><UiScramble :text="code" /></span>
                </div>
            </header>

            <slot />

            <aside class="ui-telemetry ui-telemetry-quiet" aria-label="Telemetria di connessione">
                <div class="ui-telemetry-row">
                    <span class="ui-telemetry-id">
                        <span class="ui-dish is-signal" aria-hidden="true" />
                        <UiScramble text="TLS 1.3 · Canale cifrato" />
                    </span>
                    <span class="ui-telemetry-val ui-num"><UiCountUp :value="latencyMs" :from="44" /> ms</span>
                </div>

                <div class="ui-telemetry-spark">
                    <UiSparkline :values="SPARK_VALUES" :base="15" />
                </div>

                <div class="ui-telemetry-row ui-telemetry-foot">
                    <UiScramble :text="telemetryStatus" />
                    <span class="ui-num">{{ utcClock }}</span>
                </div>
            </aside>
        </main>

        <footer class="auth-credit">Paiusco Studio</footer>
    </div>
</template>
