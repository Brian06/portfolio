import { defineConfig } from 'vitest/config';

// Unit tests only. They cover the plain TypeScript in src/lib and the content
// files, so they run in Node without building the site.
export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
    coverage: {
      provider: 'v8',
      // The code unit tests are for. Page scripts and components need a
      // browser, so the end-to-end tests cover those.
      include: ['src/lib/**/*.ts', 'src/site.config.ts'],
      reporter: ['text', 'html'],
      // `pnpm test:coverage` fails below 80% on any of these.
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
    },
  },
});
