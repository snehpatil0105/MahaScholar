import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';

function minifyCatalogPlugin(): Plugin {
  return {
    name: 'minify-public-catalog',
    apply: 'build',
    async closeBundle() {
      const distCatalog = resolve(process.cwd(), 'dist', 'catalog.json');
      try {
        const raw = await readFile(distCatalog, 'utf8');
        const minified = JSON.stringify(JSON.parse(raw));
        await writeFile(distCatalog, minified, 'utf8');
      } catch {
        // Skip if catalog.json was not emitted
      }
    },
  };
}

export default defineConfig({
  plugins: [minifyCatalogPlugin()],
});
