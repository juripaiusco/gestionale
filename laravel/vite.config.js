import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import { bunny } from 'laravel-vite-plugin/fonts';
import tailwindcss from '@tailwindcss/vite';
import inertia from '@inertiajs/vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.js'],
            refresh: true,
            fonts: [
                // Figtree = font UI del prodotto.
                // Montserrat (--font-brand) si aggiungerà quando una pagina
                // userà davvero il display brand; sul login non è renderizzato.
                bunny('Figtree', {
                    weights: [300, 400, 500, 600, 700, 800, 900],
                }),
                bunny('JetBrains Mono', {
                    weights: [400, 500, 600],
                }),
            ],
        }),
        tailwindcss(),
        inertia({ ssr: false }),
        vue(),
    ],
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./resources/js', import.meta.url)),
            '@plancia': fileURLToPath(new URL('../plancia', import.meta.url)),
            'ziggy-js': fileURLToPath(new URL('./vendor/tightenco/ziggy', import.meta.url)),
        },
    },
    server: {
        fs: {
            allow: [
                fileURLToPath(new URL('.', import.meta.url)),
                fileURLToPath(new URL('../plancia', import.meta.url)),
            ],
        },
        watch: {
            ignored: ['**/storage/framework/views/**'],
        },
    },
});
