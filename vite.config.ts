import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // build:demo: względne ścieżki, żeby strona działała z dowolnego adresu (podgląd bez serwera)
  base: process.env.VITE_DEMO === '1' ? './' : '/',
})
