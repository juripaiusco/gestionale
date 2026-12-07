<script setup>
import { ref, computed, watch, onUnmounted } from 'vue';
import { Link, usePage } from '@inertiajs/vue3';
import Icon from '@/Components/Icon.vue';
import Sidebar from '@/Components/Sidebar.vue';
import MobileTabBar from '@/Components/Layout/MobileTabBar.vue';
import { usePullToRefresh } from '@/Composables/usePullToRefresh';
import { useSidebarCollapse } from '@/Composables/useSidebarCollapse';

defineProps({
    current: { type: String, required: true },
    user: { type: String, required: true },
});

const appName = import.meta.env.VITE_APP_NAME || 'Gestionale';
const sidebarOpen = ref(false);
const { collapsed: sidebarCollapsed } = useSidebarCollapse();

watch(sidebarOpen, (open) => document.documentElement.classList.toggle('sb-lock', open));
onUnmounted(() => document.documentElement.classList.remove('sb-lock'));

const appVersion = computed(() => usePage().props.app?.version);
const { pull, refreshing, threshold: ptrThreshold } = usePullToRefresh();

// Toast globale alimentato dal flash di sessione (es. dopo un salvataggio).
const toast = ref(null);
let toastTimer = null;

watch(
    () => usePage().props.flash?.toast,
    (msg) => {
        if (!msg) return;
        toast.value = msg;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => { toast.value = null; }, 4000);
    },
    { immediate: true },
);
</script>

<template>
    <div class="app has-sidebar" :class="{ 'sb-collapsed': sidebarCollapsed }">
        <Sidebar :current="current" :user="user" :is-open="sidebarOpen" @close="sidebarOpen = false" />

        <div class="main-col">
            <header class="topbar">
                <Link class="tb-logo-link" :href="route('dashboard')" :aria-label="`${appName} — home`">
                    <b class="tb-brand">{{ appName }}</b>
                </Link>

                <button class="hamburger" :aria-label="sidebarOpen ? 'Chiudi menu' : 'Apri menu'" @click="sidebarOpen = !sidebarOpen">
                    <Icon :name="sidebarOpen ? 'x' : 'menu'" :size="20" />
                </button>
            </header>

            <div v-if="$slots['page-header']" class="page-header-slot">
                <slot name="page-header" />
            </div>

            <main>
                <div class="container">
                    <slot />
                </div>
                <footer v-if="appVersion" class="app-foot">{{ appName }} - v.{{ appVersion }}</footer>
            </main>
        </div>

        <div v-show="pull > 0 || refreshing" class="ptr" :class="{ 'ptr--settle': !pull || refreshing }"
             :style="{ '--ptr-y': pull + 'px', opacity: refreshing ? 1 : Math.min(1, pull / ptrThreshold) }"
             role="status" :aria-label="refreshing ? 'Aggiornamento in corso' : undefined">
            <span class="ptr-icon" :class="{ 'is-spinning': refreshing, 'is-ready': pull >= ptrThreshold }"
                  :style="refreshing ? null : { transform: `rotate(${pull * 3}deg)` }">
                <Icon name="refresh" :size="20" />
            </span>
        </div>

        <MobileTabBar :current="current" @navigate="sidebarOpen = false" />

        <Teleport to="body">
            <div v-if="toast" class="acc-toast">
                <Icon name="check" :size="17" />{{ toast }}
            </div>
        </Teleport>
    </div>
</template>
