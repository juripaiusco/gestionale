<script setup>
import { computed } from 'vue';

// Avatar: immagine oppure iniziali ricavate dal nome.
const props = defineProps({
    name: { type: String, default: '' },
    src: { type: String, default: null },
    size: { type: String, default: null }, // sm | lg
});

const initials = computed(() => props.name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join(''));
</script>

<template>
    <span class="ui-avatar" :class="size && `ui-avatar-${size}`" :title="name">
        <img v-if="src" :src="src" :alt="name" />
        <template v-else>{{ initials }}</template>
    </span>
</template>
