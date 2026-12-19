import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    setupFiles: './src/tests/setup.js',
    // Testes de componentes React precisam de jsdom
    // Testes unitários de utils rodam em node
    environment: 'jsdom',
    environmentMatchGlobs: [
      ['**/*.test.js', 'node'],
      ['**/*.test.jsx', 'jsdom'],
    ],
  },
})
