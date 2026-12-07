import inertia from '@inertiajs/vite';
import tailwindcss from '@tailwindcss/vite';
import { wgslVitePlugin } from '@vgpu/wgsl/loader-vite';
import react from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import { defineConfig, lazyPlugins } from 'vite-plus';

export default defineConfig({
    lint: {
        ignorePatterns: ['public/**', 'bootstrap/ssr/**', 'storage/**'],
        options: { denyWarnings: true, typeAware: true, typeCheck: true },
    },
    fmt: {
        printWidth: 120,
        tabWidth: 4,
        singleQuote: true,
        ignorePatterns: ['**/*.md', 'resources/views/**'],
    },
    plugins: lazyPlugins(() => [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.tsx'],
            refresh: false,
            detectTls: false,
        }),
        inertia(),
        react(),
        tailwindcss(),
        wgslVitePlugin(),
    ]),
    server: {
        // コンテナの中では 0.0.0.0 で待ち受けないと、ホストのブラウザから届かない（compose.yaml で渡す）...
        host: process.env.VITE_DEV_SERVER_HOST ?? 'localhost',
        // 0.0.0.0 で待ち受けると public/hot の URL も 0.0.0.0 になり、Chrome が接続をふさぐ...
        hmr: { host: process.env.VITE_HMR_HOST },
        watch: {
            ignored: ['**/storage/**'],
            usePolling: process.env.VITE_USE_POLLING === 'true',
        },
    },
});
