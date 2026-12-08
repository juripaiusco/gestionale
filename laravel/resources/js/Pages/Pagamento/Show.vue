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
    <div class="pay-page">
        <Head :title="`Rinnovo ${pagamento.nome}`">
            <meta name="robots" content="noindex, nofollow" />
            <meta name="referrer" content="no-referrer" />
        </Head>

        <div class="card pay-card">
            <div class="card-pad">
                <p class="muted">{{ appName }}</p>
                <h1>Rinnovo {{ pagamento.nome }}</h1>
                <p class="muted">{{ pagamento.cliente }} · scadenza {{ pagamento.scadenza }}</p>
            </div>

            <table class="table">
                <tbody>
                    <tr v-for="(riga, i) in pagamento.righe" :key="i">
                        <td><b>{{ riga.servizio }}</b><div v-if="riga.riferimento" class="muted">{{ riga.riferimento }}</div></td>
                        <td style="text-align: right">{{ euro(riga.prezzo) }}</td>
                    </tr>
                    <tr>
                        <td class="muted">Imponibile</td>
                        <td style="text-align: right">{{ euro(pagamento.importo) }}</td>
                    </tr>
                    <tr>
                        <td><b>Totale IVA {{ iva }}% inclusa</b></td>
                        <td style="text-align: right"><b>{{ euro(pagamento.totale) }}</b></td>
                    </tr>
                </tbody>
            </table>

            <div class="card-pad">
                <template v-if="pagamento.metodo">
                    <p>Hai scelto: <b>{{ pagamento.metodo }}</b>. Ti abbiamo mandato le istruzioni anche per email.</p>
                    <ul v-if="bonifico" class="pay-bonifico">
                        <li>Intestatario: <b>{{ bonifico.intestatario ?? '—' }}</b></li>
                        <li>IBAN: <b>{{ bonifico.iban ?? '—' }}</b></li>
                        <li>Causale: <b>{{ bonifico.causale }}</b></li>
                    </ul>
                </template>
                <form v-else @submit.prevent="scegli">
                    <fieldset class="pay-metodi">
                        <legend><b>Come vuoi pagare?</b></legend>
                        <label v-for="(label, id) in metodi" :key="id" class="pay-metodo">
                            <input v-model="form.metodo" type="radio" name="metodo" :value="id" /> {{ label }}
                        </label>
                    </fieldset>
                    <p v-if="form.errors.metodo" class="acc-row-error" role="alert">{{ form.errors.metodo }}</p>
                    <button type="submit" class="btn btn-dark" :disabled="form.processing || !form.metodo">Conferma</button>
                </form>
            </div>
        </div>
    </div>
</template>

<style scoped>
.pay-page {
    min-height: 100vh;
    display: grid;
    place-items: center;
    padding: 1.5rem;
    background: var(--bg-surface);
}
.pay-card {
    width: 100%;
    max-width: 32rem;
}
.pay-metodi {
    border: 0;
    padding: 0;
    margin: 0 0 1rem;
}
.pay-metodo {
    display: flex;
    gap: 0.5rem;
    align-items: center;
    margin-top: 0.5rem;
}
.pay-bonifico {
    margin: 0.75rem 0 0;
    padding-left: 1.1rem;
}
</style>
