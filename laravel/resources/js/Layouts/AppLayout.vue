<script setup>
import { computed, ref, watch } from 'vue';
import { Link, router, usePage } from '@inertiajs/vue3';
import { useToast } from '@plancia/vue';
import Icon from '@/Components/Icon.vue';
import { usePullToRefresh } from '@/Composables/usePullToRefresh';
import { NAV_LINKS } from '@/lib/nav';

defineProps({
    current: { type: String, required: true },
    user: { type: String, required: true },
});

const appName = import.meta.env.VITE_APP_NAME || 'Gestionale';
const sidebarOpen = ref(false);
const appVersion = computed(() => usePage().props.app?.version);
const { pull, refreshing, threshold: ptrThreshold } = usePullToRefresh();
const toast = useToast();

watch(
    () => usePage().props.flash?.toast,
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
    <div class="ui-root ui-app app-plancia" data-ui-density="compact">
        <UiSidebar v-model:open="sidebarOpen" aria-label="Menu principale">
            <template #brand>
                <UiBrand :as="Link" :href="route('dashboard')" :name="appName" :mark="appName.charAt(0)" small />
            </template>

            <div class="app-sb-cta">
                <UiButton :as="Link" :href="route('ore.create')" variant="primary" size="sm" block @click="sidebarOpen = false">
                    <Icon name="plus" :size="15" />
                    Registra ore
                </UiButton>
            </div>

            <UiNavGroup label="Moduli">
                <UiNavLink
                    v-for="l in NAV_LINKS"
                    :key="l.id"
                    :as="Link"
                    :href="route(l.route)"
                    :active="current === l.id"
                    @click="sidebarOpen = false"
                >
                    <template #icon><Icon :name="l.icon" :size="18" /></template>
                    {{ l.label }}
                </UiNavLink>
            </UiNavGroup>

            <template #foot>
                <div class="app-sb-user">
                    <UiAvatar :name="user" size="sm" />
                    <div class="app-sb-user-meta">
                        <div class="app-sb-user-name">{{ user }}</div>
                        <div class="app-sb-user-role">Amministratore</div>
                    </div>
                    <UiButton variant="ghost" size="sm" aria-label="Esci" title="Esci" @click="logout">Esci</UiButton>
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
                <UiBrand :as="Link" :href="route('dashboard')" :name="appName" :mark="appName.charAt(0)" small />
                <div class="ui-topbar-end">
                    <UiButton :as="Link" :href="route('ore.create')" variant="ghost" size="sm">
                        <Icon name="plus" :size="15" />
                        Ore
                    </UiButton>
                </div>
            </header>

            <div v-if="$slots['page-header']" class="app-page-header">
                <slot name="page-header" />
            </div>

            <main class="app-content">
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

        <UiToasts />
    </div>
</template>
