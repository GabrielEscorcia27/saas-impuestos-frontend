import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    // Esto crea un objeto vacío donde el código busca 'process.env', evitando el error
    'process.env': {},
  },
})