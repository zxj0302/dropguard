import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import fs from 'fs';
import { buildSync } from 'esbuild';

// API base URL is injected at build time (VITE_API_BASE_URL); defaults to the local dev server.
const apiBaseUrl = (
  process.env.VITE_API_BASE_URL ||
  loadEnv(process.env.NODE_ENV || 'production', process.cwd(), 'VITE_').VITE_API_BASE_URL ||
  'http://localhost:8787'
).trim().replace(/\/+$/, '');
const rawFreeMode =
  process.env.VITE_FREE_MODE ??
  loadEnv(process.env.NODE_ENV || 'production', process.cwd(), 'VITE_').VITE_FREE_MODE ??
  'true';
const freeModeFlag = String(rawFreeMode).trim().toLowerCase() === 'false' ? 'false' : 'true';
const buildDefines = {
  __DROPGUARD_API_BASE__: JSON.stringify(apiBaseUrl),
  __DROPGUARD_FREE_MODE__: JSON.stringify(freeModeFlag),
};
console.log(`[build] API base URL: ${apiBaseUrl}, FREE_MODE: ${freeModeFlag}`);

export default defineConfig({
  publicDir: false,
  plugins: [
    react(),
    {
      name: 'copy-extension-manifest-and-assets',
      closeBundle() {
        if (!fs.existsSync('dist')) {
          fs.mkdirSync('dist', { recursive: true });
        }
        if (fs.existsSync('manifest.json')) {
          fs.copyFileSync('manifest.json', 'dist/manifest.json');
          console.log('[build] Copied manifest.json to dist/');
        }
        if (fs.existsSync('_locales')) {
          fs.cpSync('_locales', 'dist/_locales', { recursive: true });
          console.log('[build] Copied _locales to dist/_locales/');
        }
        if (fs.existsSync('public/icons')) {
          fs.mkdirSync('dist/icons', { recursive: true });
          const allowedIcons = ['icon16.png', 'icon48.png', 'icon128.png'];
          let copiedCount = 0;
          for (const icon of allowedIcons) {
            const srcIcon = `public/icons/${icon}`;
            if (fs.existsSync(srcIcon)) {
              fs.copyFileSync(srcIcon, `dist/icons/${icon}`);
              copiedCount++;
            }
          }
          console.log(`[build] Copied ${copiedCount} icon(s) to dist/icons/`);
        }
        if (fs.existsSync('src/background/index.ts')) {
          buildSync({
            entryPoints: ['src/background/index.ts'],
            outfile: 'dist/background.js',
            bundle: true,
            minify: true,
            format: 'iife',
            target: 'es2022',
            sourcemap: false,
            drop: ['console', 'debugger'],
            define: buildDefines,
          });
          console.log('[build] Bundled background service worker to dist/background.js');
        }
      },
    },
  ],
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
    ...buildDefines,
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'es2022',
    sourcemap: false, // Security: Strictly disable source maps
    minify: 'terser', // Security: Industrial Terser obfuscation & minification
    terserOptions: {
      compress: {
        drop_debugger: true,
        drop_console: true,
        passes: 2,
      },
      mangle: {
        toplevel: true, // Mangle top-level variable and function names
      },
      format: {
        comments: false, // Strip all license & inline comments
      },
    },
    rollupOptions: {
      input: {
        content: resolve(__dirname, 'src/content/index.tsx'),
      },
      output: {
        entryFileNames: '[name].js',
        format: 'iife',
        name: 'DropGuardContentScript',
      },
    },
  },
});
