<script setup>
// Testata di sezione: linea sottile con due etichette ai lati.
defineProps({
    start: { type: String, default: '' },
    end: { type: String, default: '' },
});
</script>

<template>
    <div class="ui-sec-head">
        <span class="ui-label"><slot name="start">{{ start }}</slot></span>
        <span class="ui-label"><slot name="end">{{ end }}</slot></span>
    </div>
</template>
