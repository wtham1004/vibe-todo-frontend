import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  // Relative asset URLs so opening dist/index.html via file:// (or subpath deploys) still loads JS/CSS.
  base: './',
  plugins: [react()],
  server: {
    proxy: {
      '/todos': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
})
