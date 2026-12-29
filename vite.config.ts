
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';
import fs from 'fs';

export default defineConfig(({ command }) => {
  const basePath =
    process.env.VITE_BASE_PATH || '/Sarita-wedding-invitations/';

  return {
    // GitHub Pages base path
    base: command === 'build' ? basePath : '/',

    plugins: [
      react(),
      tailwindcss(),

      // Copy existing assets into the production build
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',

        closeBundle() {
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(
            __dirname,
            'src/assets'
          );
          const distAssets = path.resolve(
            distDir,
            'src/assets'
          );

          if (
            fs.existsSync(distDir) &&
            fs.existsSync(srcAssets)
          ) {
            fs.cpSync(srcAssets, distAssets, {
              recursive: true,
              force: true,
            });
          }
        },
      },
    ],

    // Dependency optimization
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'react-dom/client',
        'lucide-react',
      ],
    },

    // Module resolution
    resolve: {
      dedupe: ['react', 'react-dom'],

      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },

    // Development server
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',

      watch:
        process.env.DISABLE_HMR === 'true'
          ? null
          : {},
    },
  };
});
