<script setup>
// Guscio comune delle pagine di modifica: header con breadcrumb, Annulla/Salva.
import { router } from '@inertiajs/vue3';
import PageHeader from '@/Components/Layout/PageHeader.vue';

defineProps({
    section: { type: String, required: true },
    routeName: { type: String, required: true },
    editing: { type: Boolean, default: false },
    saving: { type: Boolean, default: false },
});

const emit = defineEmits(['save']);
</script>

<template>
    <PageHeader :crumbs="[{ label: section, href: route(routeName) }, { label: editing ? 'Modifica' : 'Nuovo', current: true }]">
        <template #actions>
            <div class="acc-head-meta">
                <slot name="extra" />
                <button type="button" class="btn btn-secondary btn-sm" @click="router.get(route(routeName))">Annulla</button>
                <button type="button" class="btn btn-dark btn-sm" :disabled="saving" @click="emit('save')">
                    <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
                    {{ saving ? 'Salvataggio…' : 'Salva' }}
                </button>
            </div>
        </template>
    </PageHeader>
</template>
