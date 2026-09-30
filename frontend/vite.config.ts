import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  server: {
    proxy: {
      // All /beacon/* traffic (REST + WebSocket) is forwarded to the backend.
      // changeOrigin rewrites the Host header so the backend accepts the request.
      // ws:true enables WebSocket proxying on the same path.
      // cookieDomainRewrite ensures Set-Cookie responses from the backend
      // are rewritten so the browser stores them for localhost:5173 as well.
      '/beacon': {
        target: 'http://localhost:8071',
        changeOrigin: true,
        ws: true,
        secure: false,
        cookieDomainRewrite: {
          // rewrite any domain the backend sends back to localhost
          // so the browser stores the cookie for the Vite origin too
          '*': 'localhost',
        },
      },
    },
  },
})
