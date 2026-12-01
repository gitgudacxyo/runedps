import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages serves from https://<user>.github.io/runedps/
export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE ?? '/runedps/',
})
