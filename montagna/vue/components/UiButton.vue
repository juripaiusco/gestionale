<script setup>
import { computed, useAttrs } from 'vue';

defineOptions({ inheritAttrs: false });

// Bottone: <UiButton variant="primary" size="lg" :loading="saving">Salva</UiButton>
// Con href diventa un <a>; con icon è circolare (metti l'icona nello slot e usa aria-label).
const props = defineProps({
    variant: { type: String, default: 'primary' }, // primary | soft | ghost | outline | link | success | warning | danger | info
    size: { type: String, default: null }, // sm | lg | xl (xl solo con icon)
    icon: { type: Boolean, default: false },
    block: { type: Boolean, default: false },
    solid: { type: Boolean, default: false },
    active: { type: Boolean, default: false },
    loading: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    dish: { type: Boolean, default: false },
    arrow: { type: Boolean, default: false },
    href: { type: String, default: null },
    as: { type: [String, Object], default: null },
    type: { type: String, default: 'button' },
});

const attrs = useAttrs();
// attributi del genitore senza onClick: il click passa da onClick() che lo blocca durante il caricamento
const rest = computed(() => {
    const { onClick, ...others } = attrs;
    return others;
});

function onClick(e) {
    if (props.loading || props.disabled) {
        e.preventDefault();
        return;
    }
    [].concat(attrs.onClick || []).forEach((fn) => fn(e));
}

const classes = computed(() => [
    'ui-btn',
    `ui-btn-${props.variant}`,
    props.size && `ui-btn-${props.size}`,
    {
        'ui-btn-icon': props.icon,
        'ui-btn-block': props.block,
        'is-solid': props.solid,
        'is-active': props.active,
        'is-loading': props.loading,
        'is-disabled': props.disabled && (props.href || props.as),
    },
]);
</script>

<template>
    <component
        :is="as || 'a'"
        v-if="(href || as) && !disabled"
        v-bind="rest"
        :href="href"
        :class="classes"
        :aria-disabled="loading || undefined"
        :aria-busy="loading || undefined"
        @click="onClick"
    >
        <span v-if="dish" class="ui-dish" />
        <slot />
        <svg v-if="arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" /></svg>
    </component>
    <!-- link disabilitato: niente href, quindi non è attivabile né raggiungibile con Tab -->
    <a v-else-if="href || as" v-bind="rest" :class="classes" role="link" aria-disabled="true">
        <span v-if="dish" class="ui-dish" />
        <slot />
        <svg v-if="arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" /></svg>
    </a>
    <!-- in caricamento resta focusabile (aria-disabled) così il focus non si perde -->
    <button v-else :type="type" :class="classes" :disabled="disabled || undefined" :aria-disabled="loading || undefined" v-bind="rest" :aria-busy="loading || undefined" @click="onClick">
        <span v-if="dish" class="ui-dish" />
        <slot />
        <svg v-if="arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" /></svg>
    </button>
</template>
