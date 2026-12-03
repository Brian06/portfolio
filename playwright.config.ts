import { defineConfig, devices } from '@playwright/test';

// End-to-end tests run against the built site, served by `astro preview`,
// so they test what gets deployed. Port 4322 leaves 4321 to the dev server.
const port = 4322;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${port}`,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    // Vite's preview server, not `astro preview`: Astro moves its preview to the
    // background when it is not run from a terminal, which ends this command.
    command: `pnpm build && pnpm exec vite preview --outDir dist --port ${port} --strictPort`,
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
