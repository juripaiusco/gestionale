<script setup>
import UiClose from './UiClose.vue';
import { enterEl, leaveEl } from './useMotion.js';
import { useToast } from './useToast.js';

const { toasts, dismiss, pause, resume, act } = useToast();

function onFocusOut(e, id) {
    if (!e.currentTarget.contains(e.relatedTarget) && !e.currentTarget.matches(':hover')) {
        resume(id);
    }
}

function onLeave(e, id) {
    if (!e.currentTarget.contains(document.activeElement)) {
        resume(id);
    }
}
</script>

<template>
    <Teleport to="body">
        <TransitionGroup tag="div" class="ui-toasts" role="status" aria-live="polite" :css="false" @enter="(el, done) => enterEl(el, 'y').then(done)" @leave="(el, done) => leaveEl(el, 'y').then(done)">
            <div
                v-for="t in toasts.items"
                :key="t.id"
                class="ui-toast"
                :class="t.variant && `ui-toast-${t.variant}`"
                :role="t.variant === 'danger' || t.variant === 'warning' ? 'alert' : undefined"
                @pointerenter="pause(t.id)"
                @pointerleave="onLeave($event, t.id)"
                @focusin="pause(t.id)"
                @focusout="onFocusOut($event, t.id)"
            >
                <span>{{ t.message }}</span>
                <button v-if="t.action" type="button" class="ui-btn ui-btn-sm" :class="t.variant === 'dark' ? 'ui-btn-ghost' : 'ui-btn-soft'" @click="act(t.id)">{{ t.action }}</button>
                <UiClose @click="dismiss(t.id)" />
            </div>
        </TransitionGroup>
    </Teleport>
</template>
