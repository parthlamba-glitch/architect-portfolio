import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from '@playwright/test';

const edgeInstalled = [process.env['ProgramFiles(x86)'], process.env.ProgramFiles]
  .filter(Boolean)
  .some((directory) => existsSync(resolve(directory, 'Microsoft/Edge/Application/msedge.exe')));

export default defineConfig({
  testDir: './tests',
  outputDir: '.test-results/run',
  reporter: [['list'], ['json', { outputFile: '.test-results/results.json' }]],
  fullyParallel: true,
  workers: 3,
  timeout: 60_000,
  use: {
    baseURL: 'http://127.0.0.1:4186',
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'firefox', use: { browserName: 'firefox' } },
    ...(edgeInstalled ? [{ name: 'edge', use: { browserName: 'chromium', channel: 'msedge' } }] : []),
  ],
  webServer: {
    command: 'node tests/serve.mjs',
    url: 'http://127.0.0.1:4187/tests/fixtures/index.html',
    timeout: 120_000,
    reuseExistingServer: false,
  },
});
