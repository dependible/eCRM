import { defineConfig } from 'vitest/config'
import path from 'path'

export default defineConfig({
  test: {
    globals:     true,
    environment: 'node',
    setupFiles:  ['./src/tests/setup.ts'],
    include:     ['src/tests/**/*.test.ts'],
    coverage: {
      reporter: ['text', 'html'],
      include:  ['src/services/**', 'src/lib/**'],
      exclude:  ['src/lib/db.ts'],
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
