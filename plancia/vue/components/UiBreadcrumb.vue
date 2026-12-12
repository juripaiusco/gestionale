<script setup>
// items: [{ label, href? }] — l'ultima voce è la pagina corrente.
defineProps({
    items: { type: Array, required: true },
    as: { type: [String, Object], default: 'a' },
});
</script>

<template>
    <nav aria-label="Percorso">
        <ol class="ui-breadcrumb">
            <li v-for="(item, i) in items" :key="i" :aria-current="i === items.length - 1 ? 'page' : undefined">
                <component :is="as" v-if="item.href && i < items.length - 1" :href="item.href">{{ item.label }}</component>
                <template v-else>{{ item.label }}</template>
            </li>
        </ol>
    </nav>
</template>
