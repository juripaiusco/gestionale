<script setup>
import { ref } from 'vue';
import UiClose from './UiClose.vue';
import { enterEl, leaveEl } from './useMotion.js';

// variant: info | success | warning | danger. solid = fondo colorato; visor = visore incassato retro-tinto.
// role: 'alert' solo per messaggi comparsi dopo un'azione e urgenti; i messaggi fissi della pagina non annunciano nulla.
defineProps({
    variant: { type: String, default: 'info' },
    title: { type: String, default: null },
    solid: { type: Boolean, default: false },
    visor: { type: Boolean, default: false },
    dismissible: { type: Boolean, default: false },
    role: { type: String, default: null }, // alert | status
});

const emit = defineEmits(['dismiss']);
const visible = ref(true);

function dismiss() {
    visible.value = false;
    emit('dismiss');
}
</script>

<template>
    <!-- comparsa: lo spazio si apre e l'alert sprofonda nel suo incasso; chiusura: torna a filo e lo spazio si chiude -->
    <Transition :css="false" @enter="(el, done) => enterEl(el, 'y').then(done)" @leave="(el, done) => leaveEl(el, 'y').then(done)">
        <div v-if="visible" class="ui-alert" :class="[`ui-alert-${variant}`, { 'ui-alert-solid': solid, 'ui-alert-visor': visor }]" :role="role || undefined">
            <div>
                <span v-if="title" class="ui-alert-title">{{ title }}</span>
                <slot />
            </div>
            <UiClose v-if="dismissible" @click="dismiss" />
        </div>
    </Transition>
</template>
