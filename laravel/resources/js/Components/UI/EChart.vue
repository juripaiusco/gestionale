<script setup>
import { BarChart, CustomChart } from 'echarts/charts';
import { GridComponent, MarkAreaComponent, MarkLineComponent, TooltipComponent } from 'echarts/components';
import * as echarts from 'echarts/core';
import { CanvasRenderer } from 'echarts/renderers';
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';

echarts.use([CustomChart, BarChart, GridComponent, TooltipComponent, MarkLineComponent, MarkAreaComponent, CanvasRenderer]);

const props = defineProps({
    option: { type: Object, required: true },
    height: { type: [Number, String], default: 260 },
    ariaLabel: { type: String, default: 'Grafico' },
});

const emit = defineEmits(['chart-click', 'theme-change']);

const host = ref(null);
let instance = null;
let ro = null;
let mq = null;

function isReducedMotion() {
    return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

function applyOption(opt) {
    if (!instance || !opt) {
        return;
    }
    const reduced = isReducedMotion();
    instance.setOption(
        {
            animation: !reduced,
            animationDuration: reduced ? 0 : 420,
            animationEasing: 'cubicOut',
            ...opt,
        },
        { notMerge: true, lazyUpdate: false },
    );
}

function onThemeChange() {
    emit('theme-change');
}

onMounted(() => {
    if (!host.value) {
        return;
    }
    instance = echarts.init(host.value, null, { renderer: 'canvas' });
    instance.on('click', (params) => emit('chart-click', params));
    applyOption(props.option);

    if (typeof ResizeObserver !== 'undefined') {
        ro = new ResizeObserver(() => {
            instance?.resize();
        });
        ro.observe(host.value);
    }

    if (typeof window !== 'undefined' && window.matchMedia) {
        mq = window.matchMedia('(prefers-color-scheme: dark)');
        mq.addEventListener?.('change', onThemeChange);
    }
});

watch(
    () => props.option,
    (opt) => applyOption(opt),
    { deep: true },
);

watch(
    () => props.height,
    () => {
        requestAnimationFrame(() => instance?.resize());
    },
);

onBeforeUnmount(() => {
    ro?.disconnect();
    mq?.removeEventListener?.('change', onThemeChange);
    instance?.dispose();
    instance = null;
});
</script>

<template>
    <div
        ref="host"
        class="ui-echart"
        role="img"
        :aria-label="ariaLabel"
        :style="{ height: typeof height === 'number' ? `${height}px` : height }"
    />
</template>
