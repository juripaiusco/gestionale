<script setup>
import { usePage } from '@inertiajs/vue3';
import { releaseSplash } from '@montagna/vue';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';

// Scocca dispositivo (Montagna .ui-device). Il visore mostra solo dati veri:
// data e ora, esito, campo attivo, stato di Maiusc.
const props = defineProps({
    title: { type: String, default: 'Area riservata' },
    readout: { type: String, default: 'Pronto' },
    hint: { type: String, default: '' },
    busy: { type: Boolean, default: false },
    fault: { type: Boolean, default: false },
    faultKey: { type: Number, default: 0 },
    faultReadout: { type: String, default: 'Accesso negato' },
    faultHint: { type: String, default: 'Email o password non corrette' },
});

const page = usePage();
const appVersion = computed(() => page.props.app?.version);
const now = ref(null);
const activeField = ref('');
const capsLock = ref(false);
const jolting = ref(false);
let clockTimer = null;
let joltTimer = null;

const dateLabel = computed(() => now.value?.toLocaleDateString('it-IT', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' }) ?? '');
const timeLabel = computed(() => now.value?.toLocaleTimeString('it-IT') ?? '');

const display = computed(() => {
    if (props.busy) {
        return { title: 'Verifica', text: 'Attendi un momento' };
    }
    return props.fault
        ? { title: props.faultReadout, text: props.faultHint }
        : { title: props.readout, text: props.hint };
});

function onFocusIn(e) {
    const label = e.target.id && document.querySelector(`label[for="${CSS.escape(e.target.id)}"]`);
    activeField.value = label ? `Campo: ${label.textContent.trim()}` : '';
}

function onKey(e) {
    capsLock.value = Boolean(e.getModifierState?.('CapsLock'));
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
    now.value = new Date();
    clockTimer = setInterval(() => {
        now.value = new Date();
    }, 1000);
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);
    releaseSplash('#ui-app-splash', { minMs: 900 });
});

onBeforeUnmount(() => {
    clearInterval(clockTimer);
    clearTimeout(joltTimer);
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('keyup', onKey);
});
</script>

<template>
    <div class="auth-shell ui-root" data-ui-style="eva">
        <main class="ui-device" :class="{ 'is-fault': fault && !busy, 'is-fault-jolt': jolting }">
            <div class="ui-device-body ui-worn ui-bolts" data-ui-worn="2">
                <header class="ui-device-head">
                    <div class="ui-device-brand">
                        <span class="ui-device-name">Gestionale</span>
                        <span v-if="appVersion" class="ui-device-ver">V.{{ appVersion }}</span>
                    </div>

                    <div class="ui-device-bezel">
                        <div class="ui-device-well">
                            <div class="ui-device-glass">
                                <div class="ui-device-row"><span>{{ dateLabel }}</span><span>{{ timeLabel }}</span></div>
                                <div class="ui-device-readout"><strong>{{ display.title }}</strong><span>{{ display.text }}</span></div>
                                <div class="ui-device-row is-foot">
                                    <span>{{ activeField || 'Accesso' }}</span>
                                    <span>Maiusc {{ capsLock ? 'attivo' : 'off' }}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <h1 class="ui-device-zone">{{ title }}</h1>
                </header>

                <section class="ui-device-base">
                    <div class="ui-device-panel" @focusin="onFocusIn" @focusout="activeField = ''">
                        <slot />
                    </div>
                </section>
            </div>
        </main>

        <footer class="auth-credit">Paiusco Studio</footer>
        <UiPageLoader />
    </div>
</template>
