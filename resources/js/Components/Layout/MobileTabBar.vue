<script setup>
// Barra di navigazione fissa in basso, solo mobile (<= 768px, vedi app.css).
import { Link } from '@inertiajs/vue3';
import Icon from '@/Components/Icon.vue';
import { NAV_LINKS } from '@/lib/nav';

const props = defineProps({
    current: { type: String, required: true },
});

const emit = defineEmits(['navigate']);
</script>

<template>
    <nav class="tabbar" aria-label="Navigazione principale">
        <Link v-for="l in NAV_LINKS" :key="l.id" class="tab" :class="{ active: props.current === l.id }" :href="route(l.route)"
              :aria-current="props.current === l.id ? 'page' : undefined" @click="emit('navigate')">
            <Icon :name="l.icon" :size="24" />
            <span>{{ l.label }}</span>
        </Link>
    </nav>
</template>
