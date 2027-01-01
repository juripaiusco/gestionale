<script setup>
// Testata unica di liste e form: il percorso fa da titolo, le eventuali azioni stanno subito dopo.
import { computed } from 'vue';
import { Link } from '@inertiajs/vue3';

const props = defineProps({
    title: { type: String, required: true },
    // Sezione di partenza: { label, href }.
    section: { type: Object, default: null },
});

const percorso = computed(() => [...(props.section ? [props.section] : []), { label: props.title }]);
</script>

<template>
    <header class="pl-page-head">
        <UiBreadcrumb title :as="Link" :items="percorso" />
        <div v-if="$slots.actions" class="pl-page-head-actions">
            <slot name="actions" />
        </div>
    </header>
</template>
