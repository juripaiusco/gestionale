<script setup>
// Testata di sezione: linea sottile con due etichette ai lati,
// oppure variante EVA (`eva`, opzionale `code`) con linea continua inline.
defineProps({
    start: { type: String, default: '' },
    end: { type: String, default: '' },
    eva: { type: Boolean, default: false },
    code: { type: [String, Number], default: null },
});
</script>

<template>
    <div v-if="eva" class="ui-sec-head-eva">
        <span v-if="code !== null" class="ui-sec-code">{{ code }} /</span>
        <span class="ui-label"><slot name="start">{{ start }}</slot></span>
        <span class="ui-sec-line" aria-hidden="true" />
        <span v-if="end || $slots.end" class="ui-sec-meta"><slot name="end">{{ end }}</slot></span>
    </div>
    <div v-else class="ui-sec-head">
        <span class="ui-label"><slot name="start">{{ start }}</slot></span>
        <span class="ui-label"><slot name="end">{{ end }}</slot></span>
    </div>
</template>
