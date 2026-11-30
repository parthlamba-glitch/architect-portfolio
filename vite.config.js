import { readFileSync, readdirSync, statSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { normaliseProjects } from './src/data/normaliseProjects.js';

function validatePortfolio() {
  return {
    name: 'validate-portfolio-data',
    buildStart() {
      const records = JSON.parse(readFileSync(new URL('./src/data/projects.json', import.meta.url), 'utf8'));
      normaliseProjects(records, {
        has(src) {
          return statSync(new URL('./public' + src, import.meta.url), { throwIfNoEntry: false })?.isFile();
        },
      });
    },
  };
}

function pdfResources() {
  return {
    name: 'portfolio-pdf-resources',
    apply: 'build',
    generateBundle() {
      for (const directory of ['cmaps', 'standard_fonts', 'iccs', 'wasm']) {
        const folder = new URL(`./node_modules/pdfjs-dist/${directory}/`, import.meta.url);
        for (const file of readdirSync(folder, { withFileTypes: true })) {
          if (!file.isFile()) continue;
          // The viewer renders PDF pages without loading the PDF.js scripting sandbox.
          if (directory === 'wasm' && file.name.startsWith('quickjs-eval.')) continue;
          this.emitFile({
            type: 'asset',
            fileName: `pdfjs/${directory}/${file.name}`,
            source: readFileSync(new URL(file.name, folder)),
          });
        }
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), validatePortfolio(), pdfResources()],
  server: {
    fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/illustrations/**'] },
  },
});
