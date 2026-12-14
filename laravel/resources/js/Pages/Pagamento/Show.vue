<script setup>
import { computed } from 'vue';
import { Head, useForm, usePage } from '@inertiajs/vue3';

const props = defineProps({
    token: { type: String, required: true },
    pagamento: { type: Object, required: true },
    metodi: { type: Object, required: true },
    bonifico: { type: Object, default: null },
});

const appName = computed(() => usePage().props.app?.name ?? '');
const euro = (n) => Number(n ?? 0).toLocaleString('it-IT', { style: 'currency', currency: 'EUR' });
const iva = computed(() => Number(props.pagamento.aliquotaIva).toLocaleString('it-IT'));

const form = useForm({ metodo: Object.keys(props.metodi)[0] ?? '' });

function scegli() {
    form.post(route('pagamento.scegli', props.token), { preserveScroll: true });
}
</script>

<template>
    <div class="ui-root pay-page">
        <Head :title="`Rinnovo ${pagamento.nome}`">
            <meta name="robots" content="noindex, nofollow" />
            <meta name="referrer" content="no-referrer" />
        </Head>

        <main class="ui-card ui-card-outline pay-card">
            <header class="ui-stack">
                <span class="ui-label">{{ appName }}</span>
                <h1 class="ui-h3">Rinnovo {{ pagamento.nome }}</h1>
                <p class="ui-small ui-muted">{{ pagamento.cliente }} · scadenza {{ pagamento.scadenza }}</p>
            </header>

            <div class="ui-table-wrap">
                <table class="ui-table ui-table-sm">
                    <tbody>
                        <tr v-for="(riga, i) in pagamento.righe" :key="i">
                            <td>
                                <div class="is-strong">{{ riga.servizio }}</div>
                                <div v-if="riga.riferimento" class="ui-small ui-muted">{{ riga.riferimento }}</div>
                            </td>
                            <td class="is-num">{{ euro(riga.prezzo) }}</td>
                        </tr>
                        <tr>
                            <td class="ui-muted">Imponibile</td>
                            <td class="is-num ui-muted">{{ euro(pagamento.importo) }}</td>
                        </tr>
                        <tr>
                            <td class="is-strong">Totale IVA {{ iva }}% inclusa</td>
                            <td class="is-num is-strong">{{ euro(pagamento.totale) }}</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <div class="pay-foot">
                <template v-if="pagamento.metodo">
                    <p class="ui-small">Hai scelto: <b>{{ pagamento.metodo }}</b>. Ti abbiamo mandato le istruzioni anche per email.</p>
                    <ul v-if="bonifico" class="ui-list ui-list-inset pay-bonifico">
                        <li class="ui-list-item"><span>Intestatario</span><span class="ui-list-meta is-strong">{{ bonifico.intestatario ?? '—' }}</span></li>
                        <li class="ui-list-item"><span>IBAN</span><span class="ui-list-meta ui-mono">{{ bonifico.iban ?? '—' }}</span></li>
                        <li class="ui-list-item"><span>Causale</span><span class="ui-list-meta">{{ bonifico.causale }}</span></li>
                    </ul>
                </template>
                <form v-else class="ui-stack" @submit.prevent="scegli">
                    <fieldset class="pay-metodi">
                        <legend class="ui-label">Come vuoi pagare?</legend>
                        <label v-for="(label, id) in metodi" :key="id" class="ui-check pay-metodo">
                            <input v-model="form.metodo" type="radio" name="metodo" :value="id" />
                            <span class="ui-check-box" aria-hidden="true" />
                            <span>{{ label }}</span>
                        </label>
                    </fieldset>
                    <UiAlert v-if="form.errors.metodo" variant="danger" role="alert">{{ form.errors.metodo }}</UiAlert>
                    <UiButton type="submit" variant="primary" :loading="form.processing" :disabled="!form.metodo">Conferma</UiButton>
                </form>
            </div>
        </main>
    </div>
</template>

<style scoped>
.pay-page {
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 24px 16px;
    background: var(--ui-bg);
}
.pay-card {
    width: min(520px, 100%);
    gap: 24px;
}
.pay-metodi {
    border: 0;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 10px;
}
.pay-metodi legend {
    margin-bottom: 8px;
}
.pay-bonifico {
    margin-top: 12px;
}
.pay-bonifico .ui-list-item {
    min-height: 42px;
    padding: 8px 2px;
}
</style>
