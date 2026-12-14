<script setup>
// Guscio comune delle pagine di modifica in Plancia: header con breadcrumb, Annulla/Salva.
import { computed } from 'vue';
import { router } from '@inertiajs/vue3';
import PageHeader from '@/Components/Layout/PageHeader.vue';

const props = defineProps({
    section: { type: String, required: true },
    routeName: { type: String, required: true },
    title: { type: String, default: null },
    newLabel: { type: String, default: 'Nuovo' },
    editing: { type: Boolean, default: false },
    saving: { type: Boolean, default: false },
});

const emit = defineEmits(['save']);

const crumbLabel = computed(() => (props.editing ? 'Modifica' : props.newLabel));
</script>

<template>
    <PageHeader sticky :crumbs="[{ label: section, href: route(routeName) }, { label: crumbLabel, current: true }]">
        <template #actions>
            <div class="pl-form-actions">
                <slot name="extra" />
                <UiButton variant="ghost" size="sm" @click="router.get(route(routeName))">Annulla</UiButton>
                <UiButton variant="primary" size="sm" :loading="saving" @click="emit('save')">
                    {{ saving ? 'Salvataggio…' : 'Salva' }}
                </UiButton>
            </div>
        </template>
    </PageHeader>
</template>
