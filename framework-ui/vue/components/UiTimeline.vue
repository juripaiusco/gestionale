<script setup>
// items: [{ time, text, active? }] — slot #item per contenuti ricchi.
defineProps({ items: { type: Array, required: true } });
</script>

<template>
    <ul class="ui-timeline">
        <li v-for="(item, i) in items" :key="i" :class="{ 'is-active': item.active }">
            <slot name="item" :item="item">
                <time>{{ item.time }}</time>{{ item.text }}
            </slot>
        </li>
    </ul>
</template>
