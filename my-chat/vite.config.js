import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Disable the floating Vite DevTools button in the corner
  devtools: false,
  plugins: [react()],
})
