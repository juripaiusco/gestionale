<script setup>
// Card di sezione Montagna (piatta con contorno sottile .ui-card-surface).
defineProps({
    title: { type: String, required: true },
    subtitle: { type: String, default: null },
    withAside: { type: Boolean, default: false },
});
</script>

<template>
    <section class="ui-card ui-card-surface pl-form-card">
        <header class="pl-sec-head" :class="{ 'has-aside': withAside || $slots.aside }">
            <div class="pl-sec-head-text">
                <h2>{{ title }}</h2>
                <p v-if="subtitle" class="ui-small ui-muted">{{ subtitle }}</p>
            </div>
            <slot name="aside" />
        </header>
        <div class="pl-sec-body">
            <slot />
        </div>
    </section>
</template>
