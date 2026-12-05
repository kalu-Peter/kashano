import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    // PHP API runs separately: `php -S localhost:8000` from the project root.
    proxy: {
      '/api': 'http://localhost:8000',
    },
  },
})
