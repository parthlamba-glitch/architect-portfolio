import { resolve } from 'node:path';
import { build, preview } from 'vite';
import config from '../vite.config.js';
import { fixtures } from './fixtures/media.mjs';

const outDir = resolve('.test-results/fixtures');
const fixtureConfig = {
  ...config,
  configFile: false,
  publicDir: false,
  plugins: [...config.plugins, {
    name: 'isolated-phase7-fixtures',
    generateBundle() {
      for (const [name, source] of Object.entries(fixtures)) {
        this.emitFile({ type: 'asset', fileName: 'portfolio-media/' + name, source });
      }
    },
  }],
  build: {
    outDir,
    emptyOutDir: true,
    rollupOptions: { input: resolve('tests/fixtures/index.html') },
  },
  logLevel: 'warn',
};

await build({ logLevel: 'warn' });
await build(fixtureConfig);
await preview({ preview: { host: '127.0.0.1', port: 4186, strictPort: true } });
await preview({ ...fixtureConfig, preview: { host: '127.0.0.1', port: 4187, strictPort: true } });
