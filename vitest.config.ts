import { defineConfig } from 'vitest/config';

// Unit tests only. They cover the plain TypeScript in src/lib and the content
// files, so they run in Node without building the site.
export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
  },
});
