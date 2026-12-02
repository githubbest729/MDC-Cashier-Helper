import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// GitHub Pages serves this repo at /MDC-Cashier-Helper/
const BASE = '/MDC-Cashier-Helper/'

export default defineConfig({
  base: BASE,
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'og-image.png', 'icons/logo.svg', 'icons/apple-touch-icon.png'],
      manifest: {
        id: BASE,
        name: 'MDC Cashier Helper',
        short_name: 'MDC Cashier',
        description: 'Offline helper for pharmacy cashiers: change calculator, medicine search, shift reports.',
        theme_color: '#00843d',
        background_color: '#00843d',
        display: 'standalone',
        orientation: 'portrait',
        scope: BASE,
        start_url: BASE,
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Precache every built asset so the app works fully offline
        globPatterns: ['**/*.{js,css,html,svg,png,ico,webmanifest}'],
        navigateFallback: BASE + 'index.html',
        cleanupOutdatedCaches: true,
      },
    }),
  ],
})
