<script setup>
import { computed } from 'vue';

const props = defineProps({
    title: { type: String, required: true },
    confirmLabel: { type: String, default: 'Conferma' },
    pendingLabel: { type: String, default: 'Attendere…' },
    danger: { type: Boolean, default: false },
    loading: { type: Boolean, default: false },
    error: { type: String, default: null },
    wide: { type: Boolean, default: false },
});

const emit = defineEmits(['confirm', 'cancel']);

const open = computed({
    get: () => true,
    set: (val) => {
        if (!val && !props.loading) {
            emit('cancel');
        }
    },
});
</script>

<template>
    <UiModal v-model="open" :title="title" :size="wide ? 'lg' : null">
        <div class="ui-stack">
            <div><slot /></div>
            <UiAlert v-if="error" variant="danger" role="alert">{{ error }}</UiAlert>
        </div>
        <template #foot>
            <UiButton variant="ghost" size="sm" :disabled="loading" @click="emit('cancel')">Annulla</UiButton>
            <UiButton
                :variant="danger ? 'danger' : 'primary'"
                :solid="danger"
                size="sm"
                :loading="loading"
                @click="emit('confirm')"
            >
                {{ loading ? pendingLabel : confirmLabel }}
            </UiButton>
        </template>
    </UiModal>
</template>
