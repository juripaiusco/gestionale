<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { Link, router, usePage } from '@inertiajs/vue3';
import { useToast } from '@plancia/vue';
import Icon from '@/Components/Icon.vue';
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

const currentNav = computed(() => {
    if (props.current) {
        return props.current;
    }
    const comp = String(page.component || '').toLowerCase();
    const prefix = comp.split('/')[0];
    return NAV_LINKS.some((l) => l.id === prefix) ? prefix : 'dashboard';
});

const { pull, refreshing, threshold: ptrThreshold } = usePullToRefresh();
const toast = useToast();
const loadingNav = ref(null);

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
    }
}

function onInertiaFinish(e) {
    const visit = e.detail?.visit || {};
    if (visit.prefetch || visit.async) {
        return;
    }
    loadingNav.value = null;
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
                <div class="app-sb-cta">
                    <UiButton
                        :as="Link"
                        :href="route('ore.create')"
                        variant="primary"
                        size="sm"
                        block
                        class="app-sb-cta-btn"
                        :title="sidebarCollapsed ? 'Registra ore' : undefined"
                        :aria-label="sidebarCollapsed ? 'Registra ore' : undefined"
                        @click="sidebarOpen = false"
                    >
                        <Icon name="plus" :size="15" />
                        <span class="ui-sidebar-label">Registra ore</span>
                    </UiButton>
                </div>

                <UiNavGroup label="Moduli">
                    <UiNavLink
                        v-for="l in NAV_LINKS"
                        :key="l.id"
                        :as="Link"
                        :href="route(l.route)"
                        :active="currentNav === l.id"
                        :loading="loadingNav === l.id"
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
                <div class="app-sb-user">
                    <UiAvatar :name="userName" size="sm" />
                    <div class="app-sb-user-meta ui-sidebar-label">
                        <div class="app-sb-user-name">{{ userName }}</div>
                        <div class="app-sb-user-role">Amministratore</div>
                    </div>
                    <UiButton
                        class="app-sb-logout"
                        variant="ghost"
                        size="sm"
                        aria-label="Esci"
                        title="Esci"
                        @click="logout"
                    >
                        <Icon name="logout" :size="16" class="app-sb-logout-ico" />
                        <span class="ui-sidebar-label">Esci</span>
                    </UiButton>
                </div>
            </template>
        </UiSidebar>

        <div class="ui-app-main app-main-col">
            <header class="ui-topbar is-sticky app-mobile-bar">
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
                <UiBrand :as="Link" :href="route('dashboard')" :name="appName" small />
                <div class="ui-topbar-end">
                    <UiButton :as="Link" :href="route('ore.create')" variant="ghost" size="sm">
                        <Icon name="plus" :size="15" />
                        Ore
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
