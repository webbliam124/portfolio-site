import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  ssr: {
    // react-helmet-async ships CommonJS that Node cannot import by name, so it is
    // bundled into the build-time renderer (src/entry-server.jsx) instead.
    noExternal: ['react-helmet-async'],
  },
})
