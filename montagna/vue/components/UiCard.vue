<script setup>
import { computed } from 'vue';

// Card piatta (in rilievo solo con `alert`): etichetta e numero in alto, contenuto, didascalia in basso.
// <UiCard label="Monitor" index="02" caption="Quattro controlli, accesi da soli."> … </UiCard>
const props = defineProps({
    label: { type: String, default: null },
    index: { type: [String, Number], default: null },
    caption: { type: String, default: null },
    size: { type: String, default: null }, // sm
    variant: { type: String, default: null }, // outline | inset | surface
    level: { type: [Number, String], default: null }, // 1 | 2 | 3 (gerarchia EVA opzionale)
    alert: { type: Boolean, default: false }, // rilievo esterno: chiede attenzione
    art: { type: Boolean, default: false }, // centra il contenuto come illustrazione
    hoverable: { type: Boolean, default: false },
    bolts: { type: Boolean, default: false }, // 4 viti incassate agli angoli (.ui-bolts)
    worn: { type: [Boolean, Number, String], default: false }, // vernice scheggiata (.ui-worn): true = media, 0 nessuna, 1 leggera, 2 media, 3 forte, 4 estrema
    as: { type: [String, Object], default: 'article' },
});

const wearLevel = computed(() => (props.worn === true || props.worn === '' ? 2 : Math.min(4, Math.max(0, Math.round(Number(props.worn)) || 0))));
</script>

<template>
    <component
        :is="as"
        class="ui-card"
        :class="[
            size && `ui-card-${size}`,
            variant && `ui-card-${variant}`,
            level && `ui-card-l${level}`,
            { 'is-hoverable': hoverable, 'is-alert': alert, 'ui-bolts': bolts, 'ui-worn': wearLevel > 0 },
        ]"
        :data-ui-worn="wearLevel || null"
    >
        <header v-if="label || index !== null || $slots.head" class="ui-card-head">
            <slot name="head">
                <span class="ui-label">{{ label }}</span>
                <span v-if="index !== null" class="ui-label">{{ index }}</span>
            </slot>
        </header>
        <div :class="art ? 'ui-card-art' : 'ui-card-body'"><slot /></div>
        <p v-if="caption || $slots.caption" class="ui-card-caption"><slot name="caption">{{ caption }}</slot></p>
        <footer v-if="$slots.foot" class="ui-card-foot"><slot name="foot" /></footer>
    </component>
</template>
