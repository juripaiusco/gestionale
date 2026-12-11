<script setup>
import UiClose from './UiClose.vue';
import { useToast } from './useToast.js';

const { toasts, dismiss } = useToast();
</script>

<template>
    <Teleport to="body">
        <div class="ui-toasts" role="status" aria-live="polite">
            <div
                v-for="t in toasts.items"
                :key="t.id"
                class="ui-toast"
                :class="[t.variant && `ui-toast-${t.variant}`, { 'is-leaving': t.leaving }]"
            >
                <span>{{ t.message }}</span>
                <UiClose @click="dismiss(t.id)" />
            </div>
        </div>
    </Teleport>
</template>
