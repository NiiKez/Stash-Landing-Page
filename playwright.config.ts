import { existsSync } from 'node:fs';
import { defineConfig } from '@playwright/test';

if (!existsSync(`${import.meta.dirname}/out/index.html`)) throw new Error('The tests run against out/. Run `npm run build` first.');

const port = Number(process.env.PORT ?? 4174);
const ci = !!process.env.CI;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  workers: '100%',
  forbidOnly: ci,
  retries: ci ? 1 : 0,
  failOnFlakyTests: ci, // the retry only tells a flaky test from a broken one
  timeout: 30_000,
  expect: { timeout: 7_000 },
  reporter: ci ? [['github'], ['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${port}`,
    locale: 'en-US',
    trace: ci ? 'retain-on-first-failure' : 'off',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        browserName: 'chromium',
        // Whatever asks for another server gets no answer, and is seen by watch() in tests/e2e/site.ts
        launchOptions: { executablePath: process.env.CHROMIUM || undefined, args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost'] },
      },
    },
    // Safari’s engine. The other files steer Chromium from the inside, which no other browser allows. It draws slowly on GitHub’s machines, so it gets more time.
    { name: 'webkit', timeout: 60_000, testMatch: /(pages|landing|journey)\.spec\.ts/, use: { browserName: 'webkit' } },
  ],
  webServer: { command: 'node scripts/serve.mjs', env: { PORT: String(port) }, url: `http://localhost:${port}/`, stdout: 'ignore' },
});
