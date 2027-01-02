import '../css/app.css';
import '@montagna/css/montagna.css';

import { createInertiaApp } from '@inertiajs/vue3';
import Montagna, { withInertiaSleep } from '@montagna/vue';
import { createApp, h } from 'vue';
import { ZiggyVue } from 'ziggy-js';
import AppLayout from './Layouts/AppLayout.vue';

const appName = import.meta.env.VITE_APP_NAME || 'Gestionale';
/** Dopo quanti ms un caricamento è lento: la pagina va a filo e compare l'indicatore; le liste si disattivano. */
const ATTESA_MS = 250;
const pages = import.meta.glob('./Pages/**/*.vue');
const isShellPage = (name) => Boolean(name && !name.startsWith('Auth/') && !name.startsWith('Pagamento/'));
const isFeritoia = (name) => Boolean(name?.startsWith('Auth/'));

const caricaPagina = withInertiaSleep(
    async (name) => {
        const loader = pages[`./Pages/${name}.vue`];
        if (!loader) {
            throw new Error(`Pagina Inertia non trovata: ${name}`);
        }
        const mod = await loader();
        if (isShellPage(name) && mod.default && mod.default.layout === undefined) {
            mod.default.layout = AppLayout;
        }
        return mod;
    },
    { isShellPage, waitMs: ATTESA_MS },
);

/*
 * Le pagine del gestionale sono ferme, tranne nei caricamenti lenti (ATTESA_MS) e nella feritoia, quando si
 * accende e quando si apre o si chiude verso l'app. Il primo caricamento lo decide app.blade.php. In uscita il
 * movimento torna prima del passaggio, in entrata si ferma a passaggio finito, prima che la pagina compaia.
 */
async function resolve(name, page) {
    const { dataset } = document.documentElement;
    if (isFeritoia(name)) {
        delete dataset.uiMotion;
    }
    const mod = await caricaPagina(name, page);
    if (!isFeritoia(name)) {
        dataset.uiMotion = 'off';
    }
    return mod;
}

createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    resolve,
    setup({ el, App, props, plugin }) {
        createApp({ render: () => h(App, props) })
            .use(plugin)
            .use(ZiggyVue)
            .use(Montagna)
            .mount(el);
    },
    progress: false,
});
