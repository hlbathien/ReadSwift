import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    coverage: {
      reporter: ['text','html'],
      include: ['src/reader/rsvp/**/*.ts','src/storage/**/*.ts']
    }
  }
});
