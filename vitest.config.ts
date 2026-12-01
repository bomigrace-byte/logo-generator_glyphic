import { defineConfig } from 'vitest/config'

/*
  The app is tested through its pure modules only: every drawing, palette and
  export is a string function of the seed, so no browser or worker is needed.
  Vitest reads this file first, which keeps the Cloudflare worker plugin out of
  the test run.
*/
export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
})
