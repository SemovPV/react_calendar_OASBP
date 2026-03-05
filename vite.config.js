import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/react_calendar_OASBP/',
  build: {
    outDir: 'dist',
    sourcemap: true,
  }
})
