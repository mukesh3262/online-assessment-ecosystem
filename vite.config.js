import react from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import path from 'path';
import { defineConfig } from 'vite';
import { getLocalIPAddress } from './resources/js/utils/network';

export default defineConfig({
    plugins: [
        laravel({
            input: [
                'resources/js/app.jsx',
                'resources/css/enhanced-equation-editor.css'
            ],
            refresh: true,
        }),
        react(),
    ],
    resolve: {
        alias: {
            '@': path.resolve('./resources/js'),
            '@codecogs/eqneditor-tinymce6': '/node_modules/@codecogs/eqneditor-tinymce6',
        },
    },
    server: {
        host: '0.0.0.0', // Listen on all interfaces
        port: 5173,
        strictPort: true,
        hmr: {
            host: 'localhost', // Use localhost for HMR
            port: 5173,
        },
        watch: {
            ignored: ['**/vendor/**', '**/storage/**'],
        },
    },
});
