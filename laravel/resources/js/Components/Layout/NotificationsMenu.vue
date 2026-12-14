<script setup>
import { computed } from 'vue';
import { router } from '@inertiajs/vue3';
import Icon from '@/Components/Icon.vue';

const props = defineProps({
    notifiche: {
        type: Object,
        default: () => ({ righe: [], totale: 0, urgenti: 0 }),
    },
});

const righe = computed(() => props.notifiche?.righe ?? []);
const totale = computed(() => props.notifiche?.totale ?? 0);
const urgenti = computed(() => props.notifiche?.urgenti ?? 0);

function apri(item, close) {
    close();
    if (item?.href) {
        router.get(item.href);
    }
}
</script>

<template>
    <UiDropdown align="end" class="app-notif">
        <template #trigger="{ toggle }">
            <UiButton
                variant="ghost"
                icon
                size="sm"
                class="app-notif-btn"
                :aria-label="totale ? `Notifiche (${totale} attive)` : 'Notifiche'"
                :title="totale ? `${totale} segnalazioni attive` : 'Nessuna notifica'"
                @click="toggle"
            >
                <Icon name="bell" :size="17" />
                <span
                    v-if="totale > 0"
                    class="app-notif-dot"
                    :class="urgenti > 0 ? 'is-danger' : 'is-signal'"
                    aria-hidden="true"
                >
                    {{ totale > 9 ? '9+' : totale }}
                </span>
            </UiButton>
        </template>

        <template #default="{ close }">
            <div class="app-notif-head">
                <span class="ui-label">Notifiche</span>
                <UiBadge v-if="totale > 0" :variant="urgenti > 0 ? 'danger' : 'warning'" class="ui-num">
                    {{ totale }}
                </UiBadge>
            </div>

            <template v-if="righe.length">
                <div class="app-notif-list">
                    <button
                        v-for="n in righe"
                        :key="n.id"
                        type="button"
                        class="ui-dropdown-item app-notif-item"
                        role="menuitem"
                        @click="apri(n, close)"
                    >
                        <span
                            class="ui-dish app-notif-dish"
                            :class="n.livello === 'urgente' ? 'is-danger' : 'is-warning'"
                            aria-hidden="true"
                        />
                        <span class="app-notif-item-body">
                            <span class="app-notif-item-top">
                                <span class="app-notif-item-title">{{ n.titolo }}</span>
                                <span class="app-notif-item-cat">{{ n.categoria }}</span>
                            </span>
                            <span class="app-notif-item-sub">{{ n.dettaglio }}</span>
                        </span>
                    </button>
                </div>
            </template>

            <div v-else class="app-notif-empty">
                <span class="ui-dish is-success" aria-hidden="true" />
                <span class="ui-small ui-muted">Nessuna criticità attiva.</span>
            </div>
        </template>
    </UiDropdown>
</template>
