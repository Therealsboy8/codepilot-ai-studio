import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './src'),
        },
    },
    server: {
        port: 3000,
        strictPort: true,
        host: true,
        allowedHosts: true,
    },
    // Use 'static' dir for web assets to avoid copying electron-builder artifacts from public/download
    publicDir: 'static',
    build: {
        outDir: 'dist',
    },
});
