import '../css/app.css';
import '@plancia/css/plancia.css';

import { createInertiaApp } from '@inertiajs/vue3';
import Plancia, { withInertiaSleep } from '@plancia/vue';
import { createApp, h } from 'vue';
import { ZiggyVue } from 'ziggy-js';

const appName = import.meta.env.VITE_APP_NAME || 'Gestionale';
const pages = import.meta.glob('./Pages/**/*.vue');

createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    resolve: withInertiaSleep((name) => {
        const loader = pages[`./Pages/${name}.vue`];
        if (!loader) {
            throw new Error(`Pagina Inertia non trovata: ${name}`);
        }
        return loader();
    }),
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
