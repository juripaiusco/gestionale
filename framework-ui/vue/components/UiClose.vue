<script setup>
defineProps({ label: { type: String, default: 'Chiudi' } });
defineEmits(['click']);
</script>

<template>
    <button type="button" class="ui-close" :aria-label="label" @click="$emit('click', $event)">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8" /></svg>
    </button>
</template>
