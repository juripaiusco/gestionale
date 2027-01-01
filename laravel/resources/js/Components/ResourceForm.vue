<script setup>
// Guscio comune delle pagine di modifica: percorso e titolo, le card nello slot, Salva e Annulla in fondo.
// Nei form lunghi la barra dei bottoni resta in vista in basso.
import { Link } from '@inertiajs/vue3';
import PageHeader from '@/Components/Layout/PageHeader.vue';

defineProps({
    section: { type: String, required: true },
    routeName: { type: String, required: true },
    title: { type: String, required: true },
    // Nome salvato del record in modifica: chiude il percorso al posto del titolo.
    record: { type: String, default: null },
    saving: { type: Boolean, default: false },
});

defineEmits(['save']);
</script>

<template>
    <div>
        <PageHeader :title="record || title" :section="{ label: section, href: route(routeName) }">
            <template v-if="$slots.extra" #actions><slot name="extra" /></template>
        </PageHeader>

        <!-- niente valori proposti dal browser: se servono suggerimenti li dà il gestionale -->
        <form class="pl-form" autocomplete="off" @submit.prevent="$emit('save')">
            <slot />
            <div class="pl-form-actions">
                <UiButton type="submit" variant="primary" :loading="saving">{{ saving ? 'Salvataggio…' : 'Salva' }}</UiButton>
                <UiButton :as="Link" :href="route(routeName)" variant="ghost">Annulla</UiButton>
            </div>
        </form>
    </div>
</template>
