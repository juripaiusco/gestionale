<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { Link, router, usePage } from '@inertiajs/vue3';
import { motionMode, setMotion, setTheme, tema, useToast } from '@montagna/vue';
import Icon from '@/Components/Icon.vue';
import GlobalSearch from '@/Components/Layout/GlobalSearch.vue';
import Letture from '@/Components/Layout/Letture.vue';
import NotificationsMenu from '@/Components/Layout/NotificationsMenu.vue';
import { usePullToRefresh } from '@/Composables/usePullToRefresh';
import { useSidebarCollapse } from '@/Composables/useSidebarCollapse';
import { NAV_GROUPS, NAV_LINKS } from '@/lib/nav';

// Barra e testata restano ferme: a ogni cambio pagina si spegne e si riaccende solo <main>.
const props = defineProps({
    current: { type: String, default: null },
    user: { type: String, default: null },
});

const page = usePage();
const appName = import.meta.env.VITE_APP_NAME || 'Gestionale';
const sidebarOpen = ref(false);
const contenuto = ref(null);
const { collapsed: sidebarCollapsed, toggle: toggleSidebar } = useSidebarCollapse();
const appVersion = computed(() => page.props.app?.version);
const userName = computed(() => props.user || page.props.auth?.user?.name || '');
const shell = computed(() => page.props.shell ?? null);
const conteggi = computed(() => shell.value?.sidebarStats ?? {});

const currentNav = computed(() => {
    if (props.current) {
        return props.current;
    }
    const prefix = String(page.component || '').toLowerCase().split('/')[0];
    return NAV_LINKS.some((l) => l.id === prefix) ? prefix : 'dashboard';
});

const badge = (id) => ({
    preventivi: { n: conteggi.value.preventiviDaFare, variant: null },
    fatture: { n: conteggi.value.fattureInRitardo, variant: 'danger' },
}[id] ?? { n: 0 });

const scorciatoie = computed(() => [
    { id: 'pv-fare', titolo: 'Preventivi da fare', badge: conteggi.value.preventiviDaFare, href: route('preventivi', { stato: 'bozza' }) },
    { id: 'pv-conf', titolo: 'Preventivi da confermare', badge: conteggi.value.preventiviDaConfermare, href: route('preventivi', { stato: 'inviato' }) },
    { id: 'ft-scad', titolo: 'Fatture scadute', badge: conteggi.value.fattureInRitardo, href: route('fatture', { stato: 'scaduta' }) },
    { id: 'ct-aperti', titolo: 'Contenitori aperti', badge: conteggi.value.progettiAperti, href: route('contenitori', { stato: 'aperto' }) },
    { id: 'sc-attive', titolo: 'Scadenze attive', href: route('scadenze', { stato: 'attive' }) },
]);

/* ---------- aspetto e movimento ---------- */
const TEMI = [{ id: 'light', label: 'Giorno' }, { id: 'dark', label: 'Notte' }];
const MOVIMENTI = [{ id: 'full', label: 'Sempre' }, { id: 'open', label: "All'apertura" }, { id: 'off', label: 'Mai' }];
const movimento = ref(motionMode());

function scegliMovimento(modo) {
    setMotion(modo);
    movimento.value = modo;
}

// La barra del browser segue il fondo della pagina, con il tema scelto e la stagione del giorno.
async function coloraBarraBrowser() {
    await nextTick();
    const fondo = getComputedStyle(document.documentElement).backgroundColor;
    document.querySelectorAll('meta[name="theme-color"]:not(#ui-theme-color-accesso)').forEach((m) => {
        m.content = fondo;
    });
}

watch(tema, coloraBarraBrowser);

/* ---------- navigazione ---------- */
const { pull, refreshing, threshold: ptrThreshold } = usePullToRefresh();
const toast = useToast();
const loadingNav = ref(null);

function navIdFromUrl(url) {
    try {
        const seg = new URL(String(url), window.location.origin).pathname.split('/').filter(Boolean)[0] ?? 'dashboard';
        return NAV_LINKS.some((l) => l.id === seg) ? seg : null;
    } catch {
        return null;
    }
}

function onInertiaStart(e) {
    const visit = e.detail?.visit || {};
    if (visit.prefetch || visit.async) {
        return;
    }
    const target = navIdFromUrl(visit.url);
    if (target && target !== currentNav.value) {
        loadingNav.value = target;
    }
}

function onInertiaFinish(e) {
    const visit = e.detail?.visit || {};
    if (!visit.prefetch && !visit.async) {
        loadingNav.value = null;
    }
}

onMounted(() => {
    document.addEventListener('inertia:start', onInertiaStart);
    document.addEventListener('inertia:finish', onInertiaFinish);
    coloraBarraBrowser();
});

onBeforeUnmount(() => {
    document.removeEventListener('inertia:start', onInertiaStart);
    document.removeEventListener('inertia:finish', onInertiaFinish);
});

watch(
    () => page.props.flash?.toast,
    (msg) => {
        if (msg) {
            toast.show(msg, { variant: 'success', timeout: 3600 });
        }
    },
    { immediate: true },
);

function logout() {
    sidebarOpen.value = false;
    router.post(route('logout'));
}
</script>

<template>
    <div class="ui-root ui-app app-montagna" :class="{ 'is-collapsed': sidebarCollapsed }">
        <button type="button" class="ui-btn ui-btn-primary app-salta" @click="contenuto.focus()">Vai al contenuto</button>

        <UiSidebar v-model:open="sidebarOpen" aria-label="Menu principale">
            <template #brand>
                <UiMarchio :as="Link" :href="route('dashboard')" :name="appName" :version="appVersion" :title="sidebarCollapsed ? appName : undefined" />
                <UiButton
                    class="ui-sidebar-toggle"
                    variant="ghost"
                    icon
                    size="sm"
                    :aria-label="sidebarCollapsed ? 'Espandi menu' : 'Comprimi menu'"
                    :title="sidebarCollapsed ? 'Espandi menu' : 'Comprimi menu'"
                    :aria-expanded="!sidebarCollapsed"
                    @click="toggleSidebar"
                >
                    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M10 3.5 5.5 8 10 12.5" />
                    </svg>
                </UiButton>
            </template>

            <div class="ui-sidebar-body">
                <Letture v-if="shell" class="app-letture-menu" pannello :telemetry="shell.telemetry" />

                <nav class="app-voci" aria-label="Sezioni">
                    <div v-for="g in NAV_GROUPS" :key="g.label" class="ui-nav-group" role="group" :aria-label="g.label">
                        <UiNavLink
                            v-for="l in g.links"
                            :key="l.id"
                            :as="Link"
                            :href="route(l.route)"
                            :active="currentNav === l.id"
                            :loading="loadingNav === l.id"
                            :badge="badge(l.id).n || null"
                            :badge-variant="badge(l.id).variant"
                            :title="sidebarCollapsed ? l.label : undefined"
                            :aria-label="badge(l.id).n ? `${l.label}, ${badge(l.id).n} da gestire` : l.label"
                            @click="sidebarOpen = false"
                        >
                            <template #icon><Icon :name="l.icon" :size="18" /></template>
                            <span class="ui-sidebar-label">{{ l.label }}</span>
                        </UiNavLink>
                    </div>
                </nav>
            </div>

            <template #foot>
                <UiDropdown up class="app-utente">
                    <template #trigger="{ toggle }">
                        <button type="button" class="ui-sidebar-user" :aria-label="`Account di ${userName}`" @click="toggle">
                            <UiAvatar :name="userName" size="sm" />
                            <span class="ui-sidebar-user-meta ui-sidebar-label">
                                <span class="ui-sidebar-user-name">{{ userName }}</span>
                                <span class="ui-sidebar-user-role">Amministratore</span>
                            </span>
                            <Icon name="chevron" :size="15" class="ui-sidebar-user-caret ui-sidebar-label" />
                        </button>
                    </template>

                    <div class="app-scelta" role="group" aria-label="Aspetto">
                        <span aria-hidden="true">Aspetto</span>
                        <div>
                            <button v-for="t in TEMI" :key="t.id" type="button" role="menuitemradio" class="ui-btn ui-btn-ghost ui-btn-sm" :class="{ 'is-active': tema === t.id }" :aria-checked="tema === t.id" @click="setTheme(t.id)">{{ t.label }}</button>
                        </div>
                    </div>
                    <div class="app-scelta" role="group" aria-label="Movimento delle pagine">
                        <span aria-hidden="true">Movimento delle pagine</span>
                        <div>
                            <button v-for="m in MOVIMENTI" :key="m.id" type="button" role="menuitemradio" class="ui-btn ui-btn-ghost ui-btn-sm" :class="{ 'is-active': movimento === m.id }" :aria-checked="movimento === m.id" @click="scegliMovimento(m.id)">{{ m.label }}</button>
                        </div>
                    </div>
                    <UiDropdownDivider />
                    <UiDropdownItem @click="logout">
                        <Icon name="logout" :size="16" />
                        Esci
                    </UiDropdownItem>
                </UiDropdown>
            </template>
        </UiSidebar>

        <div class="app-colonna">
            <header class="app-testata">
                <UiButton class="ui-app-menu" variant="ghost" icon size="sm" aria-label="Apri il menu" @click="sidebarOpen = true">
                    <Icon name="menu" :size="18" />
                </UiButton>
                <GlobalSearch :scorciatoie="scorciatoie" />
                <Letture v-if="shell" class="app-letture" :telemetry="shell.telemetry" />
                <NotificationsMenu :notifiche="shell?.notifiche" />
            </header>

            <main ref="contenuto" class="app-pagina" data-ui-page-scope tabindex="-1">
                <slot />
            </main>

            <footer class="app-piede">Paiusco Studio - {{ appName }}<template v-if="appVersion"> V.{{ appVersion }}</template></footer>
        </div>

        <div
            v-show="pull > 0 || refreshing"
            class="ptr"
            :class="{ 'ptr--settle': !pull || refreshing }"
            :style="{ '--ptr-y': pull + 'px', opacity: refreshing ? 1 : Math.min(1, pull / ptrThreshold) }"
            role="status"
            :aria-label="refreshing ? 'Aggiornamento in corso' : undefined"
        >
            <span
                class="ptr-icon"
                :class="{ 'is-spinning': refreshing, 'is-ready': pull >= ptrThreshold }"
                :style="refreshing ? null : { transform: `rotate(${pull * 3}deg)` }"
            >
                <Icon name="refresh" :size="20" />
            </span>
        </div>

        <UiPageLoader />
        <UiToasts />
    </div>
</template>
