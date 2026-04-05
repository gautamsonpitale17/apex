import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
// Root-relative URLs — required for Vercel (and typical static hosts at domain root).
// For GitHub Pages project sites (…/repo-name/), set base to '/<repo-name>/' or use a relative base in a branch/env-specific config.
export default defineConfig({
  base: '/',
  plugins: [react()],
})
