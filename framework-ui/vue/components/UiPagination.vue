<script setup>
import { computed } from 'vue';

// Paginazione compatta con ellissi. Emette update:page; per i link Inertia usa lo slot #page.
const props = defineProps({
    page: { type: Number, required: true },
    pages: { type: Number, required: true },
    window: { type: Number, default: 1 },
});

const emit = defineEmits(['update:page']);

const list = computed(() => {
    const out = [];
    for (let p = 1; p <= props.pages; p++) {
        if (p === 1 || p === props.pages || Math.abs(p - props.page) <= props.window) {
            out.push(p);
        } else if (out[out.length - 1] !== '…') {
            out.push('…');
        }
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
    <nav aria-label="Pagine">
        <ul class="ui-pagination">
            <li><button type="button" class="ui-page" :class="{ 'is-disabled': page <= 1 }" aria-label="Precedente" @click="go(page - 1)">‹</button></li>
            <li v-for="(p, i) in list" :key="i">
                <span v-if="p === '…'" class="ui-page is-disabled">…</span>
                <slot v-else name="page" :page="p" :active="p === page">
                    <button type="button" class="ui-page" :class="{ 'is-active': p === page }" :aria-current="p === page ? 'page' : undefined" @click="go(p)">{{ p }}</button>
                </slot>
            </li>
            <li><button type="button" class="ui-page" :class="{ 'is-disabled': page >= pages }" aria-label="Successiva" @click="go(page + 1)">›</button></li>
        </ul>
    </nav>
</template>
