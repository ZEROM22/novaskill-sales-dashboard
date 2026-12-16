import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // Relative base lets the build run from any path (GitHub Pages project URL, any static host).
  base: './',
  plugins: [react()],
})
