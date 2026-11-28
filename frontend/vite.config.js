import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // In development, forward /api/* to the Express backend. The browser
    // only ever talks to the Vite origin, so there is no CORS to configure
    // and cookies just work. In production Netlify will do the same
    // forwarding via a redirect in netlify.toml (added at deploy time).
    proxy: {
      '/api': 'http://localhost:4000',
    },
  },
})
