<script setup>
import { ref } from 'vue';
import { Link, router } from '@inertiajs/vue3';
import Icon from '@/Components/Icon.vue';
import { useSidebarCollapse } from '@/Composables/useSidebarCollapse';
import { NAV_LINKS } from '@/lib/nav';

defineProps({
    current: { type: String, required: true },
    user: { type: String, required: true },
    isOpen: { type: Boolean, default: false },
});

const emit = defineEmits(['close']);

const acctOpen = ref(false);
const { collapsed, toggle } = useSidebarCollapse();
const appName = import.meta.env.VITE_APP_NAME || 'Gestionale';

function handleNavigate() {
    emit('close');
    acctOpen.value = false;
}

function logout() {
    handleNavigate();
    router.post(route('logout'));
}
</script>

<template>
    <div class="sidebar-overlay" :class="{ 'sb-open': isOpen }" @click="emit('close')"></div>

    <aside class="sidebar" :class="{ 'sb-open': isOpen }">
        <div class="sb-top">
            <Link :href="route('dashboard')" :aria-label="`${appName} — home`" class="sb-brand" @click="handleNavigate">
                <span class="sb-brand-mark">{{ appName.charAt(0) }}</span>
                <span class="sb-brand-name sb-label">{{ appName }}</span>
            </Link>
            <button type="button" class="sb-toggle" :aria-label="collapsed ? 'Espandi menu' : 'Comprimi menu'"
                    :title="collapsed ? 'Espandi menu' : 'Comprimi menu'" :aria-expanded="!collapsed" @click="toggle">
                <Icon name="chevron" :size="14" />
            </button>
        </div>

        <Link class="btn btn-dark sb-new" :href="route('ore.create')" :title="collapsed ? 'Registra ore' : null"
              @click="handleNavigate">
            <Icon name="plus" :size="18" /><span class="sb-label">Registra ore</span>
        </Link>

        <nav class="sb-nav">
            <Link v-for="l in NAV_LINKS" :key="l.id" :href="route(l.route)"
                  class="sb-link" :class="{ active: current === l.id }"
                  :title="collapsed ? l.label : null" :aria-label="l.label"
                  @click="handleNavigate">
                <Icon :name="l.icon" :size="20" /><span class="sb-label">{{ l.label }}</span>
            </Link>
        </nav>

        <div class="sb-foot">
            <div style="position: relative">
                <div v-if="acctOpen" class="card sb-acct-menu">
                    <button type="button" class="sb-acct-item sb-acct-item--danger" @click="logout">
                        <Icon name="logout" :size="17" />Esci
                    </button>
                </div>
                <button type="button" class="sb-user" :class="{ open: acctOpen }" :title="collapsed ? user : null"
                        @click="acctOpen = !acctOpen">
                    <div class="sb-avatar">{{ user.charAt(0) }}</div>
                    <div class="sb-user-tx">
                        <div class="sb-user-name">{{ user }}</div>
                        <div class="sb-user-role">Amministratore</div>
                    </div>
                    <span class="sb-user-caret"><Icon name="chevron" :size="16" /></span>
                </button>
            </div>
        </div>
    </aside>
</template>
