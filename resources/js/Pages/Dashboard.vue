<script setup>
import { computed } from 'vue';
import { Head, Link, router, usePage } from '@inertiajs/vue3';
import AppLayout from '@/Layouts/AppLayout.vue';
import Icon from '@/Components/Icon.vue';
import WidgetHeader from '@/Components/Layout/WidgetHeader.vue';
import OreBar from '@/Components/OreBar.vue';

defineProps({
    stats: { type: Object, required: true },
    contenitori: { type: Array, required: true },
});

const userName = computed(() => usePage().props.auth?.user?.name ?? '');
const fmt = (n) => Number(n ?? 0).toLocaleString('it-IT', { maximumFractionDigits: 2 });
</script>

<template>
    <Head title="Dashboard" />

    <AppLayout current="dashboard" :user="userName">
        <div class="dash-head">
            <div>
                <h1>Ciao, {{ userName.split(' ')[0] }} 👋</h1>
                <p class="muted">Riepilogo dell'attività</p>
            </div>
        </div>

        <div class="stat-grid stat-grid--3">
            <Link :href="route('clienti')" class="card card-pad" style="text-decoration: none">
                <div class="stat-header"><Icon name="contacts" :size="18" /><span class="stat-label">Clienti</span></div>
                <div class="stat-value">{{ stats.clienti }}</div>
            </Link>
            <Link :href="route('contenitori')" class="card card-pad" style="text-decoration: none">
                <div class="stat-header"><Icon name="bookmark" :size="18" /><span class="stat-label">Contenitori aperti</span></div>
                <div class="stat-value">{{ stats.contenitoriAperti }}</div>
            </Link>
            <Link :href="route('ore')" class="card card-pad" style="text-decoration: none">
                <div class="stat-header"><Icon name="clock" :size="18" /><span class="stat-label">Ore questo mese</span></div>
                <div class="stat-value">{{ fmt(stats.oreMese) }}</div>
            </Link>
        </div>

        <div class="card card-clip">
            <div class="card-pad card-pad--flush">
                <WidgetHeader title="Contenitori aperti" sub="Gli ultimi aperti, con le ore usate">
                    <template #action>
                        <button class="btn btn-light btn-sm" @click="router.visit(route('contenitori'))">
                            Vedi tutti <Icon name="arrowRight" :size="15" />
                        </button>
                    </template>
                </WidgetHeader>
            </div>
            <table class="table table--responsive-cards">
                <thead>
                    <tr><th>Codice</th><th>Cliente</th><th>Tipo</th><th>Ore</th></tr>
                </thead>
                <tbody>
                    <tr v-if="contenitori.length === 0">
                        <td colspan="4" class="table-empty"><div class="table-empty__text">Nessun contenitore aperto</div></td>
                    </tr>
                    <tr v-for="c in contenitori" :key="c.id" class="tr-clickable" @click="router.get(route('contenitori.edit', c.id))">
                        <td data-label="Codice"><b>{{ c.codice }}</b></td>
                        <td data-label="Cliente">{{ c.cliente ?? '—' }}</td>
                        <td data-label="Tipo">{{ c.tipo }}</td>
                        <td data-label="Ore"><OreBar :usate="c.oreUsate" :vendute="c.oreVendute" /></td>
                    </tr>
                </tbody>
            </table>
        </div>
    </AppLayout>
</template>
