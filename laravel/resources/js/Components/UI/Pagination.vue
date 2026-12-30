<script setup>
import { Link } from '@inertiajs/vue3';
import Icon from '@/Components/Icon.vue';

// Paginazione Montagna (.ui-pagination / .ui-page) per il paginator Laravel + Inertia.
const props = defineProps({
    links: { type: Array, required: true },
});

const isPrev = (i) => i === 0;
const isNext = (i) => i === props.links.length - 1;
</script>

<template>
    <nav aria-label="Paginazione">
        <ul class="ui-pagination">
            <li v-for="(link, i) in links" :key="i">
                <Link
                    :href="link.url ?? '#'"
                    class="ui-page"
                    :class="{ 'is-active': link.active, 'is-disabled': !link.url }"
                    :aria-current="link.active ? 'page' : undefined"
                    :aria-disabled="!link.url ? 'true' : undefined"
                    :aria-label="isPrev(i) ? 'Pagina precedente' : isNext(i) ? 'Pagina successiva' : undefined"
                    :tabindex="!link.url ? -1 : undefined"
                    preserve-scroll
                    preserve-state
                >
                    <Icon v-if="isPrev(i)" name="chevron" :size="14" class="pagination__arrow pagination__arrow--prev" />
                    <Icon v-else-if="isNext(i)" name="chevron" :size="14" class="pagination__arrow pagination__arrow--next" />
                    <span v-else v-html="link.label" />
                </Link>
            </li>
        </ul>
    </nav>
</template>
