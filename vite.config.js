import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Must match the GitHub repository name, which is the path Pages serves from.
  base: '/AVINASH_PORTFOLIO/',
  plugins: [react()],
})
