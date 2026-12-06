import { copyFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * GitHub Pages only knows about real files, so opening /MarketDesk/stock/NVDA directly
 * would hit its 404 page. Serving a copy of index.html as 404.html lets the app load
 * and the router show the right page.
 */
function spaFallback(): Plugin {
  let outDir = 'dist';
  return {
    name: 'spa-fallback-404',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      copyFileSync(resolve(outDir, 'index.html'), resolve(outDir, '404.html'));
    },
  };
}

export default defineConfig({
  // Path the site is served from. '/' locally; the Pages workflow sets '/<repo>/'.
  base: process.env.BASE_PATH ?? '/',
  plugins: [react(), spaFallback()],
  server: { port: 5173 },
});
