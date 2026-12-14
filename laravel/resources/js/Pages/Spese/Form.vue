<script setup>
import { computed } from 'vue';
import { Head, useForm } from '@inertiajs/vue3';
import SectionCard from '@/Components/Layout/SectionCard.vue';
import ResourceForm from '@/Components/ResourceForm.vue';

const props = defineProps({
    spesa: { type: Object, default: null },
    categorie: { type: Object, required: true },
});

const editing = computed(() => Boolean(props.spesa));
const pageTitle = computed(() => (editing.value ? 'Modifica spesa' : 'Nuova spesa'));
const s = props.spesa;

const form = useForm({
    fornitore: s?.fornitore ?? '',
    descrizione: s?.descrizione ?? '',
    categoria: s?.categoria ?? 'fornitori',
    importo: s?.importo ?? '',
    scadenza: s?.scadenza ?? '',
    pagata_il: s?.pagata_il ?? '',
});

const categorieOptions = computed(() => Object.entries(props.categorie).map(([value, label]) => ({ value, label })));

function save() {
    form.transform((d) => ({ ...d, pagata_il: d.pagata_il || null }));
    if (editing.value) {
        form.put(route('spese.update', props.spesa.id));
    } else {
        form.post(route('spese.store'));
    }
}
</script>

<template>
    <div class="page-view">
        <Head :title="pageTitle" />
        <ResourceForm
            section="Spese"
            route-name="spese"
            :title="pageTitle"
            new-label="Nuova"
            :editing="editing"
            :saving="form.processing"
            @save="save"
        />

        <form class="pl-form" @submit.prevent="save">
            <SectionCard title="Spesa" subtitle="Una spesa da sostenere: fornitore, importo e scadenza.">
                <div class="ui-form-grid">
                    <UiField id="sp-forn" label="Fornitore" required wide :error="form.errors.fornitore">
                        <UiInput v-model="form.fornitore" type="text" />
                    </UiField>
                    <UiField id="sp-descr" label="Descrizione" wide :error="form.errors.descrizione">
                        <UiInput v-model="form.descrizione" type="text" />
                    </UiField>
                    <UiField id="sp-cat" label="Categoria" required :error="form.errors.categoria">
                        <UiSelect v-model="form.categoria" :options="categorieOptions" />
                    </UiField>
                    <UiField id="sp-importo" label="Importo" required :error="form.errors.importo">
                        <UiInput v-model="form.importo" type="number" min="0" step="0.01">
                            <template #suffix>€</template>
                        </UiInput>
                    </UiField>
                    <UiField id="sp-scad" label="Scadenza" required :error="form.errors.scadenza">
                        <UiDatepicker v-model="form.scadenza" />
                    </UiField>
                    <UiField id="sp-pagata" label="Pagata il" :error="form.errors.pagata_il">
                        <UiDatepicker v-model="form.pagata_il" />
                    </UiField>
                </div>
            </SectionCard>
            <button type="submit" hidden></button>
        </form>
    </div>
</template>
