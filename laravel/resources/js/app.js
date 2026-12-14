import '../css/app.css';
import '@plancia/css/plancia.css';

import { createInertiaApp } from '@inertiajs/vue3';
import Plancia from '@plancia/vue';
import { createApp, h } from 'vue';
import { ZiggyVue } from 'ziggy-js';

const appName = import.meta.env.VITE_APP_NAME || 'Gestionale';

createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    pages: './Pages', // @inertiajs/vite riscrive questo in un resolve() con glob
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
