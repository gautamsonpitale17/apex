import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
// Use a relative base so static hosts work when the site is not at the domain root
// (e.g. GitHub Pages project pages: https://user.github.io/repo-name/).
export default defineConfig({
  base: './',
  plugins: [react()],
})
