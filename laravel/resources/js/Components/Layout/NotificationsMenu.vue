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
                :aria-label="totale ? `Notifiche, ${totale} attive` : 'Notifiche, nessuna attiva'"
                @click="toggle"
            >
                <Icon name="bell" :size="17" />
                <span
                    v-if="totale > 0"
                    class="ui-btn-badge"
                    :class="urgenti > 0 ? 'is-danger' : 'is-signal'"
                    aria-hidden="true"
                >
                    {{ totale > 9 ? '9+' : totale }}
                </span>
            </UiButton>
        </template>

        <template #default="{ close }">
            <div v-if="righe.length" class="app-notif-list">
                <button v-for="n in righe" :key="n.id" type="button" class="ui-dropdown-item app-notif-item" role="menuitem" @click="apri(n, close)">
                    {{ n.titolo }}
                    <small>{{ n.categoria }}, {{ n.dettaglio }}</small>
                </button>
            </div>
            <p v-else class="app-notif-empty">Niente da segnalare.</p>
        </template>
    </UiDropdown>
</template>
