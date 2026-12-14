<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { Link, router, usePage } from '@inertiajs/vue3';
import { useToast } from '@plancia/vue';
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
const sidebarOpen = ref(false);
const { collapsed: sidebarCollapsed, toggle: toggleSidebar } = useSidebarCollapse();
const appVersion = computed(() => page.props.app?.version);
const userName = computed(() => props.user || page.props.auth?.user?.name || '');
const userEmail = computed(() => page.props.auth?.user?.email || '');

const shell = computed(() => page.props.shell ?? null);
const telemetry = computed(() => shell.value?.telemetry ?? { ore14gg: [], oreSettimana: 0, critici: 0 });
const sidebarStats = computed(() => shell.value?.sidebarStats ?? {
    preventiviDaFare: 0,
    preventiviDaConfermare: 0,
    progettiAperti: 0,
    progettiCritici: 0,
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

const telemetryDishClass = computed(() => {
    if (telemetry.value.critici > 0) {
        return 'is-danger';
    }
    if (sidebarStats.value.preventiviDaFare > 0) {
        return 'is-warning';
    }
    return 'is-signal';
});

const sidebarAlertsTotal = computed(
    () => (sidebarStats.value.preventiviDaFare || 0) + (sidebarStats.value.fattureInRitardo || 0) + (sidebarStats.value.progettiCritici || 0),
);

const sidebarDishClass = computed(() => {
    if (sidebarStats.value.fattureInRitardo > 0 || sidebarStats.value.progettiCritici > 0) {
        return 'is-danger';
    }
    if (sidebarStats.value.preventiviDaFare > 0) {
        return 'is-warning';
    }
    return 'is-success';
});

const fmtHoursShort = (n) => `${(Math.round((Number(n) || 0) * 10) / 10).toLocaleString('it-IT')} h`;

function navBadge(id) {
    if (id === 'preventivi' && sidebarStats.value.preventiviDaFare > 0) {
        return { text: String(sidebarStats.value.preventiviDaFare), variant: 'warning' };
    }
    if (id === 'fatture' && sidebarStats.value.fattureInRitardo > 0) {
        return { text: String(sidebarStats.value.fattureInRitardo), variant: 'danger' };
    }
    if (id === 'contenitori' && sidebarStats.value.progettiCritici > 0) {
        return { text: String(sidebarStats.value.progettiCritici), variant: 'danger' };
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
    <div class="ui-root ui-app app-plancia" :class="{ 'is-collapsed': sidebarCollapsed }" data-ui-density="compact">
        <UiSidebar v-model:open="sidebarOpen" aria-label="Menu principale">
            <template #brand>
                <UiBrand :as="Link" :href="route('dashboard')" small :aria-label="appName" :title="sidebarCollapsed ? appName : undefined">
                    <span class="ui-brand-word" aria-hidden="true"><span>{{ appName.charAt(0) }}</span><span class="ui-sidebar-label">{{ appName.slice(1) }}</span></span>
                </UiBrand>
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
                <!-- Pannello dati live EVA sempre visibile (al posto del pulsante Registra ore) -->
                <aside class="app-sb-telemetry" aria-label="Stato operativo live">
                    <div class="app-sb-telemetry-head">
                        <span class="app-sb-telemetry-status" :title="`${sidebarAlertsTotal} segnalazioni · ${sidebarStats.progettiAperti} progetti aperti`">
                            <span class="ui-dish" :class="sidebarDishClass" aria-hidden="true" />
                            <span class="ui-sidebar-label ui-sec-index">STATO // LIVE</span>
                        </span>
                        <span v-if="sidebarAlertsTotal > 0" class="app-sb-collapsed-count ui-num">
                            {{ sidebarAlertsTotal }}
                        </span>
                    </div>

                    <div class="app-sb-telemetry-grid">
                        <Link
                            :href="route('preventivi', { stato: 'bozza' })"
                            class="app-sb-stat"
                            title="Preventivi in bozza da preparare"
                            @click="sidebarOpen = false"
                        >
                            <span class="app-sb-stat-label">Da fare</span>
                            <span class="app-sb-stat-val ui-num" :class="{ 'ui-text-warning': sidebarStats.preventiviDaFare > 0 }">
                                {{ sidebarStats.preventiviDaFare }}
                            </span>
                        </Link>
                        <Link
                            :href="route('contenitori', { stato: 'aperto' })"
                            class="app-sb-stat"
                            title="Progetti e contenitori aperti"
                            @click="sidebarOpen = false"
                        >
                            <span class="app-sb-stat-label">Aperti</span>
                            <span class="app-sb-stat-val ui-num">
                                {{ sidebarStats.progettiAperti }}
                            </span>
                        </Link>
                        <Link
                            :href="route('fatture', { stato: 'scaduta' })"
                            class="app-sb-stat"
                            title="Fatture scadute non incassate"
                            @click="sidebarOpen = false"
                        >
                            <span class="app-sb-stat-label">Ritardi</span>
                            <span class="app-sb-stat-val ui-num" :class="{ 'ui-text-danger': sidebarStats.fattureInRitardo > 0 }">
                                {{ sidebarStats.fattureInRitardo }}
                            </span>
                        </Link>
                    </div>
                </aside>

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

                <div class="ui-topbar-end app-topbar-end">
                    <Link
                        v-if="shell"
                        :href="route('ore')"
                        class="ui-screen app-topbar-screen"
                        aria-label="Ore registrate negli ultimi 7 giorni"
                        :title="`Ore registrate negli ultimi 7 giorni: ${fmtHoursShort(telemetry.oreSettimana)} (andamento ultimi 14 giorni) — clicca per aprire Ore`"
                    >
                        <span class="ui-dish" :class="telemetryDishClass" aria-hidden="true" />
                        <span class="ui-screen-label">Ore 7gg</span>
                        <UiSparkline
                            v-if="telemetry.ore14gg?.length >= 2"
                            :values="telemetry.ore14gg"
                            height="16px"
                            :color="telemetry.critici > 0 ? '#f2642a' : '#4fd18b'"
                        />
                        <span class="ui-screen-val">{{ fmtHoursShort(telemetry.oreSettimana) }}</span>
                    </Link>

                    <span v-if="shell" class="ui-vr app-topbar-sep" aria-hidden="true" />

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

            <footer v-if="appVersion" class="app-plancia-foot">
                {{ appName }} · v.{{ appVersion }}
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
