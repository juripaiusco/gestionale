<script setup>
import { computed } from 'vue';
import { Head, useForm, usePage } from '@inertiajs/vue3';
import AppLayout from '@/Layouts/AppLayout.vue';
import SectionCard from '@/Components/Layout/SectionCard.vue';
import FieldRow from '@/Components/UI/FieldRow.vue';
import ResourceForm from '@/Components/ResourceForm.vue';

const props = defineProps({
    spesa: { type: Object, default: null },
    categorie: { type: Object, required: true },
});

const userName = computed(() => usePage().props.auth?.user?.name ?? '');
const editing = computed(() => Boolean(props.spesa));
const s = props.spesa;

const form = useForm({
    fornitore: s?.fornitore ?? '',
    descrizione: s?.descrizione ?? '',
    categoria: s?.categoria ?? 'fornitori',
    importo: s?.importo ?? '',
    scadenza: s?.scadenza ?? '',
    pagata_il: s?.pagata_il ?? '',
});

function save() {
    form.transform((d) => ({ ...d, pagata_il: d.pagata_il || null }));
    if (editing.value) form.put(route('spese.update', props.spesa.id));
    else form.post(route('spese.store'));
}
</script>

<template>
    <Head :title="editing ? 'Modifica spesa' : 'Nuova spesa'" />
    <AppLayout current="spese" :user="userName">
        <template #page-header>
            <ResourceForm section="Spese" route-name="spese" :editing="editing" :saving="form.processing" @save="save" />
        </template>

        <form class="acc-content" style="max-width: 40rem" @submit.prevent="save">
            <SectionCard title="Spesa" subtitle="Una spesa da sostenere: fornitore, importo e scadenza.">
                <FieldRow id="sp-forn" label="Fornitore *" :error="form.errors.fornitore">
                    <input id="sp-forn" v-model="form.fornitore" class="control" type="text" />
                </FieldRow>
                <FieldRow id="sp-descr" label="Descrizione" :error="form.errors.descrizione">
                    <input id="sp-descr" v-model="form.descrizione" class="control" type="text" />
                </FieldRow>
                <div class="acc-field-row">
                    <FieldRow id="sp-cat" label="Categoria *" :error="form.errors.categoria">
                        <select id="sp-cat" v-model="form.categoria" class="control">
                            <option v-for="(label, id) in categorie" :key="id" :value="id">{{ label }}</option>
                        </select>
                    </FieldRow>
                    <FieldRow id="sp-importo" label="Importo (€) *" :error="form.errors.importo">
                        <input id="sp-importo" v-model="form.importo" class="control" type="number" min="0" step="0.01" />
                    </FieldRow>
                </div>
                <div class="acc-field-row">
                    <FieldRow id="sp-scad" label="Scadenza *" :error="form.errors.scadenza" style="margin-bottom: 0">
                        <input id="sp-scad" v-model="form.scadenza" class="control" type="date" />
                    </FieldRow>
                    <FieldRow id="sp-pagata" label="Pagata il" :error="form.errors.pagata_il" style="margin-bottom: 0">
                        <input id="sp-pagata" v-model="form.pagata_il" class="control" type="date" />
                    </FieldRow>
                </div>
            </SectionCard>
            <button type="submit" hidden></button>
        </form>
    </AppLayout>
</template>
