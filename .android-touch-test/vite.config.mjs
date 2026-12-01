import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url));

export default defineConfig(({ command, isPreview }) => {
  if (command !== 'serve' || isPreview) {
    throw new Error('The Android viewer fixtures are available only from the development server.');
  }

  return {
    root: path('./'),
    envDir: path('./'),
    publicDir: false,
    cacheDir: path('./.cache'),
    css: { postcss: path('../') },
    plugins: [react()],
    server: {
      fs: {
        strict: true,
        allow: [path('./'), path('../src/'), path('../node_modules/')],
        deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/illustrations/**'],
      },
    },
  };
});
