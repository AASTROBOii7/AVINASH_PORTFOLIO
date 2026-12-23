import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Relative asset URLs, so the build works at a domain root and under
  // https://<user>.github.io/<repo>/ without knowing the repo name.
  base: './',
  plugins: [react()],
})
