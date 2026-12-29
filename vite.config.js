import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // The build is one script with nothing to preload, so Vite's helper for it (a
  // fetch() that scripts/check-csp.js can't follow) would never do anything.
  build: { modulePreload: { polyfill: false } },
})
