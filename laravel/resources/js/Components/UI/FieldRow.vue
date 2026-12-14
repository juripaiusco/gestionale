<script setup>
defineProps({
    id: { type: String, default: null },
    label: { type: String, default: null },
    help: { type: String, default: null },
    error: { type: String, default: null },
    required: { type: Boolean, default: false },
    wide: { type: Boolean, default: false },
});
</script>

<template>
    <UiField :id="id" :label="label" :help="help" :error="error" :required="required" :wide="wide">
        <slot />
    </UiField>
</template>
