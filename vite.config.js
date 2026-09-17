import { defineConfig } from 'vite';

// Relative base so the built site works both at the root of a domain and
// under a GitHub Pages project path (https://<user>.github.io/<repo>/).
export default defineConfig({
  base: './',
  server: {
    port: 5173,
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    // Keep every icon as a real file in dist/assets (no base64 inlining).
    assetsInlineLimit: 0,
  },
});
