import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Served from https://<user>.github.io/SIP/ on GitHub Pages.
export default defineConfig({
  base: '/SIP/',
  plugins: [react()],
})
