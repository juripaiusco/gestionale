<script setup>
import { computed } from 'vue';

// Paginazione compatta con ellissi. Emette update:page; per i link Inertia usa lo slot #page.
const props = defineProps({
    page: { type: Number, required: true },
    pages: { type: Number, required: true },
    window: { type: Number, default: 1 },
    ariaLabel: { type: String, default: 'Paginazione' },
});

const emit = defineEmits(['update:page']);

const list = computed(() => {
    const total = Math.max(0, Math.floor(props.pages));
    if (total <= 0) {
        return [];
    }
    const start = Math.max(2, props.page - props.window);
    const end = Math.min(total - 1, props.page + props.window);
    const out = [1];
    if (start > 2) {
        out.push('…');
    }
    for (let p = start; p <= end; p++) {
        out.push(p);
    }
    if (end < total - 1) {
        out.push('…');
    }
    if (total > 1) {
        out.push(total);
    }
    return out;
});

function go(p) {
    if (p >= 1 && p <= props.pages && p !== props.page) {
        emit('update:page', p);
    }
}
</script>

<template>
    <nav :aria-label="ariaLabel">
        <ul class="ui-pagination">
            <li><button type="button" class="ui-page" :class="{ 'is-disabled': page <= 1 }" :disabled="page <= 1" aria-label="Pagina precedente" @click="go(page - 1)">‹</button></li>
            <li v-for="(p, i) in list" :key="i">
                <span v-if="p === '…'" class="ui-page is-disabled" aria-hidden="true">…</span>
                <slot v-else name="page" :page="p" :active="p === page">
                    <button type="button" class="ui-page" :class="{ 'is-active': p === page }" :aria-label="`Pagina ${p}`" :aria-current="p === page ? 'page' : undefined" @click="go(p)">{{ p }}</button>
                </slot>
            </li>
            <li><button type="button" class="ui-page" :class="{ 'is-disabled': page >= pages }" :disabled="page >= pages" aria-label="Pagina successiva" @click="go(page + 1)">›</button></li>
        </ul>
    </nav>
</template>
