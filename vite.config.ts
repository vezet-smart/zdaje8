import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Sama informacja, czy to wdrożenie ma klucz AI, żeby teksty nie obiecywały oceny, której nie ma. Klucz nie trafia do przeglądarki.
  define: {
    'import.meta.env.VITE_OCENA_AI': JSON.stringify(
      process.env.ANTHROPIC_API_KEY || process.env.OPENAI_API_KEY || process.env.OPENROUTER_API_KEY ? '1' : '',
    ),
  },
  // build:demo: względne ścieżki, żeby strona działała z dowolnego adresu (podgląd bez serwera)
  base: process.env.VITE_DEMO === '1' ? './' : '/',
})
