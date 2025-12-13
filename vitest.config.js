import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
    plugins: [react()],
    test: {
        globals: true,
        environment: 'jsdom',
        setupFiles: './src/test/setup.js',
    },
    resolve: {
        alias: {
            '@app': path.resolve(__dirname, './src/app'),
            '@assets': path.resolve(__dirname, './src/assets'),
            '@configs': path.resolve(__dirname, './src/configs'),
            '@context': path.resolve(__dirname, './src/context'),
            '@helpers': path.resolve(__dirname, './src/helpers'),
            '@layout': path.resolve(__dirname, './src/layout'),
            '@modules': path.resolve(__dirname, './src/pages'),
            '@routes': path.resolve(__dirname, './src/routes'),
            '@services': path.resolve(__dirname, './src/services'),
            '@stores': path.resolve(__dirname, './src/stores'),
            '@theme': path.resolve(__dirname, './src/theme'),
            '@utils': path.resolve(__dirname, './src/utils'),
            '@ability': path.resolve(__dirname, './src/ability'),
        },
    },
});

