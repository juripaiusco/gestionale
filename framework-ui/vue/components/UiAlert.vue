<script setup>
import { ref } from 'vue';
import UiClose from './UiClose.vue';

// variant: info | success | warning | danger. solid = fondo colorato invece che incassato.
defineProps({
    variant: { type: String, default: 'info' },
    title: { type: String, default: null },
    solid: { type: Boolean, default: false },
    dismissible: { type: Boolean, default: false },
});

const emit = defineEmits(['dismiss']);
const visible = ref(true);

function dismiss() {
    visible.value = false;
    emit('dismiss');
}
</script>

<template>
    <Transition name="ui-fade">
        <div v-if="visible" class="ui-alert" :class="[`ui-alert-${variant}`, { 'ui-alert-solid': solid }]" role="alert">
            <div>
                <span v-if="title" class="ui-alert-title">{{ title }}</span>
                <slot />
            </div>
            <UiClose v-if="dismissible" @click="dismiss" />
        </div>
    </Transition>
</template>
