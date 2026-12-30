<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { Link, router, usePage } from '@inertiajs/vue3';
import { useToast } from '@montagna/vue';
import Icon from '@/Components/Icon.vue';
import GlobalSearch from '@/Components/Layout/GlobalSearch.vue';
import NotificationsMenu from '@/Components/Layout/NotificationsMenu.vue';
import { usePullToRefresh } from '@/Composables/usePullToRefresh';
import { useSidebarCollapse } from '@/Composables/useSidebarCollapse';
import { NAV_LINKS } from '@/lib/nav';

const props = defineProps({
    current: { type: String, default: null },
    user: { type: String, default: null },
});

const page = usePage();
const appName = import.meta.env.VITE_APP_NAME || 'Gestionale';
const appNameUpper = computed(() => String(appName || 'Gestionale').toUpperCase());
const sidebarOpen = ref(false);
const { collapsed: sidebarCollapsed, toggle: toggleSidebar } = useSidebarCollapse();
const appVersion = computed(() => page.props.app?.version);
const userName = computed(() => props.user || page.props.auth?.user?.name || '');
const userEmail = computed(() => page.props.auth?.user?.email || '');

const shell = computed(() => page.props.shell ?? null);
const telemetry = computed(() => shell.value?.telemetry ?? {
    fatturatoBloccato: 0,
    fattureScaduteCount: 0,
    progettiARischio: 0,
    prossimaScadenza: null,
    ore14gg: [],
    oreSettimana: 0,
    critici: 0,
});
const sidebarStats = computed(() => shell.value?.sidebarStats ?? {
    preventiviDaFare: 0,
    preventiviDaConfermare: 0,
    progettiAperti: 0,
    progettiCritici: 0,
    progettiScaduti: 0,
    pacchettiDaRinnovare: 0,
    fattureInRitardo: 0,
    oreSettimana: 0,
});

const currentNav = computed(() => {
    if (props.current) {
        return props.current;
    }
    const comp = String(page.component || '').toLowerCase();
    const prefix = comp.split('/')[0];
    return NAV_LINKS.some((l) => l.id === prefix) ? prefix : 'dashboard';
});

const breadcrumbs = computed(() => {
    const nav = NAV_LINKS.find((l) => l.id === currentNav.value);

    if (!nav || nav.id === 'dashboard') {
        return [{ label: 'Dashboard' }];
    }

    const parts = String(page.component || '').split('/');
    const view = parts[1] || '';

    if (view === 'Index' || !view) {
        return [{ label: nav.label, href: route(nav.route) }, { label: 'Lista' }];
    }

    const items = [{ label: nav.label, href: route(nav.route) }];
    if (view === 'Form') {
        const isEdit = String(page.url || '').includes('/modifica');
        items.push({ label: isEdit ? 'Modifica' : 'Nuovo' });
    } else {
        items.push({ label: view });
    }
    return items;
});

const sidebarAlertsTotal = computed(
    () => (sidebarStats.value.progettiScaduti || 0) + (sidebarStats.value.pacchettiDaRinnovare || 0),
);

const fmtHoursShort = (n) => `${(Math.round((Number(n) || 0) * 10) / 10).toLocaleString('it-IT')} h`;

const fmtEurInt = (n) => {
    const val = Math.round(Math.abs(Number(n) || 0));
    const formatted = String(val).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return `${(Number(n) || 0) < 0 ? '−' : ''}${formatted} €`;
};

const nextDeadlineLabel = computed(() => {
    const sc = telemetry.value.prossimaScadenza;
    if (!sc) {
        return '—';
    }
    if (sc.giorni < 0) {
        return `${sc.giorni} gg`;
    }
    if (sc.giorni === 0) {
        return 'Oggi';
    }
    if (sc.giorni === 1) {
        return 'Domani';
    }
    if (sc.dataIso) {
        const [y, m, d] = sc.dataIso.split('-').map(Number);
        return new Date(y, m - 1, d).toLocaleDateString('it-IT', { day: 'numeric', month: 'short' });
    }
    return sc.data || '—';
});

const nextDeadlineTitle = computed(() => {
    const sc = telemetry.value.prossimaScadenza;
    if (!sc) {
        return 'Nessuna scadenza attiva';
    }
    const chi = sc.cliente ? ` · ${sc.cliente}` : '';
    const quando = sc.giorni < 0
        ? `scaduta da ${-sc.giorni} gg`
        : sc.giorni === 0
            ? 'oggi'
            : sc.giorni === 1
                ? 'domani'
                : `tra ${sc.giorni} gg (${sc.data})`;
    return `Prossima scadenza: ${sc.nome}${chi} — ${quando}`;
});

const topbarHasAlert = computed(() => (
    (telemetry.value.fatturatoBloccato || 0) > 0
    || (telemetry.value.progettiARischio || 0) > 0
    || Boolean(telemetry.value.prossimaScadenza && telemetry.value.prossimaScadenza.giorni < 0)
));

function navBadge(id) {
    if (id === 'preventivi' && sidebarStats.value.preventiviDaFare > 0) {
        return { text: String(sidebarStats.value.preventiviDaFare), variant: 'warning' };
    }
    if (id === 'fatture' && sidebarStats.value.fattureInRitardo > 0) {
        return { text: String(sidebarStats.value.fattureInRitardo), variant: 'danger' };
    }
    return null;
}

const { pull, refreshing, threshold: ptrThreshold } = usePullToRefresh();
const toast = useToast();
const loadingNav = ref(null);
const crumbErasing = ref(false);
const reloadingPage = ref(false);

function navIdFromUrl(url) {
    if (!url) {
        return null;
    }
    try {
        const path = new URL(String(url), window.location.origin).pathname;
        if (path === '/' || path.startsWith('/dashboard')) {
            return 'dashboard';
        }
        const seg = path.split('/').filter(Boolean)[0];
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
    const targetId = navIdFromUrl(visit.url);
    if (!targetId) {
        return;
    }
    let targetPath = '';
    try {
        targetPath = new URL(String(visit.url), window.location.origin).pathname;
    } catch {
        return;
    }
    if (targetId !== currentNav.value || targetPath !== window.location.pathname) {
        loadingNav.value = targetId;
        crumbErasing.value = true;
    }
}

function onInertiaFinish(e) {
    const visit = e.detail?.visit || {};
    if (visit.prefetch || visit.async) {
        return;
    }
    loadingNav.value = null;
    crumbErasing.value = false;
}

onMounted(() => {
    document.addEventListener('inertia:start', onInertiaStart);
    document.addEventListener('inertia:finish', onInertiaFinish);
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

function refreshCurrent() {
    if (reloadingPage.value) {
        return;
    }
    reloadingPage.value = true;
    router.reload({
        preserveScroll: true,
        onSuccess: () => toast.show('Dati aggiornati.', { variant: 'success', timeout: 2200 }),
        onFinish: () => {
            reloadingPage.value = false;
        },
    });
}

function logout() {
    sidebarOpen.value = false;
    router.post(route('logout'));
}
</script>

<template>
    <div class="ui-root ui-app app-montagna" :class="{ 'is-collapsed': sidebarCollapsed }" data-ui-style="eva" data-ui-density="compact">
        <UiSidebar v-model:open="sidebarOpen" aria-label="Menu principale">
            <template #brand>
                <Link
                    :href="route('dashboard')"
                    class="ui-brand-eva is-split is-sidebar"
                    :aria-label="appName"
                    :title="sidebarCollapsed ? appName : undefined"
                >
                    <span class="ui-engraved ui-brand-word" aria-hidden="true"><span>{{ appNameUpper.charAt(0) }}</span><span class="ui-sidebar-label">{{ appNameUpper.slice(1) }}</span></span>
                    <span v-if="appVersion" class="ui-brand-eva-meta ui-engraved ui-num ui-sidebar-label" aria-hidden="true">V.{{ appVersion }}</span>
                </Link>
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
                <!-- Stato progetti sempre visibile: schermo a pannello come quello della topbar -->
                <Link
                    :href="`${route('dashboard')}#progetti`"
                    class="ui-screen ui-screen-panel app-sb-screen"
                    :class="{ 'is-alert': sidebarStats.progettiScaduti > 0 }"
                    :title="`Progetti aperti: ${sidebarStats.progettiAperti} · scaduti: ${sidebarStats.progettiScaduti} · pacchetti da rinnovare: ${sidebarStats.pacchettiDaRinnovare}`"
                    @click="sidebarOpen = false"
                >
                    <span class="ui-screen-head">
                        <span>
                            <span class="ui-dish" aria-hidden="true" />
                            <span class="ui-screen-label ui-sidebar-label">Progetti</span>
                        </span>
                        <span v-if="sidebarAlertsTotal > 0" class="ui-screen-val app-sb-screen-count">{{ sidebarAlertsTotal }}</span>
                    </span>

                    <span class="ui-screen-cells is-centered">
                        <span class="ui-screen-cell">
                            <span class="ui-screen-label">Aperti</span>
                            <span class="ui-screen-val">{{ sidebarStats.progettiAperti }}</span>
                        </span>
                        <span class="ui-screen-cell">
                            <span class="ui-screen-label">Scaduti</span>
                            <span class="ui-screen-val" :class="{ 'is-alert': sidebarStats.progettiScaduti > 0 }">{{ sidebarStats.progettiScaduti }}</span>
                        </span>
                        <span class="ui-screen-cell">
                            <span class="ui-screen-label">Rinnovi</span>
                            <span class="ui-screen-val" :class="{ 'is-warn': sidebarStats.pacchettiDaRinnovare > 0 }">{{ sidebarStats.pacchettiDaRinnovare }}</span>
                        </span>
                    </span>
                    <span class="ui-screen-status ui-sidebar-label">{{ sidebarAlertsTotal > 0 ? 'Attenzione' : 'Operativo' }}</span>
                </Link>

                <UiNavGroup label="Sezioni">
                    <UiNavLink
                        v-for="l in NAV_LINKS"
                        :key="l.id"
                        :as="Link"
                        :href="route(l.route)"
                        :active="currentNav === l.id"
                        :loading="loadingNav === l.id"
                        :badge="navBadge(l.id)?.text"
                        :badge-variant="navBadge(l.id)?.variant"
                        :title="sidebarCollapsed ? l.label : undefined"
                        :aria-label="l.label"
                        @click="sidebarOpen = false"
                    >
                        <template #icon><Icon :name="l.icon" :size="18" /></template>
                        <span class="ui-sidebar-label">{{ l.label }}</span>
                    </UiNavLink>
                </UiNavGroup>
            </div>

            <template #foot>
                <div class="app-sb-foot-wrap">
                    <UiDropdown up>
                        <template #trigger="{ toggle }">
                            <button
                                type="button"
                                class="ui-sidebar-user"
                                :title="sidebarCollapsed ? `${userName} · Account` : undefined"
                                @click="toggle"
                            >
                                <UiAvatar :name="userName" size="sm" />
                                <span class="ui-sidebar-user-meta ui-sidebar-label">
                                    <span class="ui-sidebar-user-name">{{ userName }}</span>
                                    <span class="ui-sidebar-user-role">Amministratore</span>
                                </span>
                                <Icon name="chevron" :size="15" class="ui-sidebar-user-caret ui-sidebar-label" />
                            </button>
                        </template>

                        <div class="ui-dropdown-header app-sb-user-pop-head">
                            <div class="app-sb-user-pop-name">{{ userName }}</div>
                            <div v-if="userEmail" class="app-sb-user-pop-email">{{ userEmail }}</div>
                        </div>
                        <UiDropdownDivider />
                        <UiDropdownItem danger @click="logout">
                            <Icon name="logout" :size="16" />
                            Esci
                        </UiDropdownItem>
                    </UiDropdown>
                </div>
            </template>
        </UiSidebar>

        <div class="ui-app-main app-main-col">
            <header class="ui-topbar is-sticky app-topbar">
                <div class="app-topbar-start">
                    <UiButton
                        class="ui-app-menu"
                        variant="soft"
                        icon
                        size="sm"
                        aria-label="Apri il menu"
                        @click="sidebarOpen = true"
                    >
                        <Icon name="menu" :size="18" />
                    </UiButton>

                    <UiBreadcrumb :as="Link" :items="breadcrumbs" scramble :erasing="crumbErasing" class="app-topbar-crumb" />
                </div>

                <div v-if="shell" class="app-topbar-center">
                    <div
                        class="ui-screen ui-screen-segments app-topbar-screen"
                        :class="{ 'is-alert': topbarHasAlert }"
                        role="region"
                        aria-label="Indicatori di performance"
                    >
                        <span class="ui-dish" aria-hidden="true" />

                        <Link
                            :href="telemetry.fattureScaduteCount > 0 ? `${route('dashboard')}#da-gestire` : route('fatture')"
                            class="ui-screen-seg"
                            :title="telemetry.fattureScaduteCount > 0 ? `${telemetry.fattureScaduteCount} ${telemetry.fattureScaduteCount === 1 ? 'fattura scaduta' : 'fatture scadute'}: ${fmtEurInt(telemetry.fatturatoBloccato)}` : 'Nessuna fattura scaduta'"
                        >
                            <span class="ui-screen-label">Fatture scadute</span>
                            <span class="ui-screen-val" :class="{ 'is-alert': telemetry.fatturatoBloccato > 0 }">{{ fmtEurInt(telemetry.fatturatoBloccato) }}</span>
                        </Link>

                        <Link
                            :href="`${route('dashboard')}#progetti`"
                            class="ui-screen-seg"
                            :title="telemetry.progettiARischio > 0 ? `${telemetry.progettiARischio} progetti scaduti o a rischio sforamento ore` : 'Nessun progetto a rischio'"
                        >
                            <span class="ui-screen-label">A rischio</span>
                            <span class="ui-screen-val" :class="{ 'is-alert': telemetry.progettiARischio > 0 }">{{ telemetry.progettiARischio }}</span>
                        </Link>

                        <Link
                            :href="telemetry.prossimaScadenza?.href || route('scadenze')"
                            class="ui-screen-seg"
                            :title="nextDeadlineTitle"
                        >
                            <span class="ui-screen-label">Scadenza</span>
                            <span
                                class="ui-screen-val"
                                :class="{
                                    'is-alert': telemetry.prossimaScadenza && telemetry.prossimaScadenza.giorni < 0,
                                    'is-warn': telemetry.prossimaScadenza && telemetry.prossimaScadenza.giorni >= 0 && telemetry.prossimaScadenza.giorni <= 7,
                                }"
                            >
                                {{ nextDeadlineLabel }}
                            </span>
                        </Link>

                        <Link
                            :href="route('ore')"
                            class="ui-screen-seg ui-screen-seg-extra"
                            :title="`Ore registrate negli ultimi 7 giorni: ${fmtHoursShort(telemetry.oreSettimana)} (andamento ultimi 14 giorni) — clicca per aprire Ore`"
                        >
                            <span class="ui-screen-label">Ore 7gg</span>
                            <UiSparkline
                                v-if="telemetry.ore14gg?.length >= 2"
                                :values="telemetry.ore14gg"
                                height="16px"
                            />
                            <span class="ui-screen-val">{{ fmtHoursShort(telemetry.oreSettimana) }}</span>
                        </Link>
                    </div>
                </div>

                <div class="ui-topbar-end app-topbar-end">
                    <GlobalSearch />

                    <UiDropdown align="end">
                        <template #trigger="{ toggle }">
                            <UiButton
                                variant="ghost"
                                icon
                                size="sm"
                                aria-label="Filtri rapidi"
                                title="Filtri rapidi"
                                @click="toggle"
                            >
                                <Icon name="funnel" :size="16" />
                            </UiButton>
                        </template>
                        <span class="ui-dropdown-header ui-label">Filtri rapidi</span>
                        <UiDropdownItem :as="Link" :href="route('preventivi', { stato: 'bozza' })">
                            Preventivi da fare
                            <UiBadge v-if="sidebarStats.preventiviDaFare" variant="warning" class="ui-ml-auto ui-num">{{ sidebarStats.preventiviDaFare }}</UiBadge>
                        </UiDropdownItem>
                        <UiDropdownItem :as="Link" :href="route('preventivi', { stato: 'inviato' })">
                            Preventivi da confermare
                            <UiBadge v-if="sidebarStats.preventiviDaConfermare" class="ui-ml-auto ui-num">{{ sidebarStats.preventiviDaConfermare }}</UiBadge>
                        </UiDropdownItem>
                        <UiDropdownItem :as="Link" :href="route('contenitori', { stato: 'aperto' })">
                            Progetti aperti
                        </UiDropdownItem>
                        <UiDropdownItem :as="Link" :href="route('fatture', { stato: 'scaduta' })">
                            Fatture scadute
                            <UiBadge v-if="sidebarStats.fattureInRitardo" variant="danger" class="ui-ml-auto ui-num">{{ sidebarStats.fattureInRitardo }}</UiBadge>
                        </UiDropdownItem>
                        <UiDropdownItem :as="Link" :href="route('scadenze', { stato: 'attive' })">
                            Scadenze attive
                        </UiDropdownItem>
                    </UiDropdown>

                    <NotificationsMenu :notifiche="shell?.notifiche" />

                    <UiButton
                        variant="ghost"
                        icon
                        size="sm"
                        :loading="reloadingPage"
                        aria-label="Aggiorna vista"
                        title="Aggiorna vista"
                        @click="refreshCurrent"
                    >
                        <Icon name="refresh" :size="16" />
                    </UiButton>
                </div>
            </header>

            <main class="app-content" data-ui-page-scope>
                <slot />
            </main>

            <footer v-if="appVersion" class="app-montagna-foot">
                {{ appName }} · V.{{ appVersion }}
            </footer>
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
