import '../css/app.css';
import '@plancia/css/plancia.css';

import { createInertiaApp } from '@inertiajs/vue3';
import Plancia, { withInertiaSleep } from '@plancia/vue';
import { createApp, h } from 'vue';
import { ZiggyVue } from 'ziggy-js';
import AppLayout from './Layouts/AppLayout.vue';

const appName = import.meta.env.VITE_APP_NAME || 'Gestionale';
const pages = import.meta.glob('./Pages/**/*.vue');
const isShellPage = (name) => Boolean(name && !name.startsWith('Auth/') && !name.startsWith('Pagamento/'));

createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    resolve: withInertiaSleep(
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
        { isShellPage },
    ),
    setup({ el, App, props, plugin }) {
        createApp({ render: () => h(App, props) })
            .use(plugin)
            .use(ZiggyVue)
            .use(Plancia)
            .mount(el);
    },
    progress: {
        color: '#e8541e', // --ui-signal (Plancia)
    },
});
