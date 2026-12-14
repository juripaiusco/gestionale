<script setup>
import { computed } from 'vue';
import { Head, useForm } from '@inertiajs/vue3';
import SectionCard from '@/Components/Layout/SectionCard.vue';
import FieldRow from '@/Components/UI/FieldRow.vue';
import ResourceForm from '@/Components/ResourceForm.vue';

const props = defineProps({
    registrazione: { type: Object, default: null },
    contenitori: { type: Array, required: true },
});

const editing = computed(() => Boolean(props.registrazione));
const r = props.registrazione;

const form = useForm({
    contenitore_id: r?.contenitore_id ?? '',
    data: r?.data ?? new Date().toISOString().slice(0, 10),
    ore: r?.ore ?? '',
    descrizione: r?.descrizione ?? '',
});

function save() {
    if (editing.value) form.put(route('ore.update', props.registrazione.id));
    else form.post(route('ore.store'));
}
</script>

<template>
    <div class="page-view">
        <Head :title="editing ? 'Modifica ore' : 'Registra ore'" />
        <ResourceForm section="Ore" route-name="ore" :editing="editing" :saving="form.processing" @save="save" />

        <form class="acc-content" style="max-width: 40rem" @submit.prevent="save">
            <SectionCard title="Registrazione ore" subtitle="Ore lavorate su un contenitore aperto.">
                <FieldRow id="or-cont" label="Contenitore *" :error="form.errors.contenitore_id">
                    <select id="or-cont" v-model="form.contenitore_id" class="control">
                        <option value="">— scegli —</option>
                        <option v-for="c in contenitori" :key="c.id" :value="c.id">{{ c.codice }}</option>
                    </select>
                </FieldRow>
                <div class="acc-field-row">
                    <FieldRow id="or-data" label="Data *" :error="form.errors.data">
                        <input id="or-data" v-model="form.data" class="control" type="date" />
                    </FieldRow>
                    <FieldRow id="or-ore" label="Ore *" :error="form.errors.ore">
                        <input id="or-ore" v-model="form.ore" class="control" type="number" min="0.25" max="24" step="0.25" />
                    </FieldRow>
                </div>
                <FieldRow id="or-descr" label="Descrizione" :error="form.errors.descrizione" style="margin-bottom: 0">
                    <input id="or-descr" v-model="form.descrizione" class="control" type="text" />
                </FieldRow>
            </SectionCard>
            <button type="submit" hidden></button>
        </form>
    </div>
</template>
