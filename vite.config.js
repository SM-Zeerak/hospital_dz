import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [react()],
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
            '@components': path.resolve(__dirname, './src/components'),
            '@hooks': path.resolve(__dirname, './src/hooks'),
        },
        extensions: ['.jsx', '.js', '.json'],
    },
    server: {
        port: 3000,
        open: true,
    },
});

