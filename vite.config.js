import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['vite.svg'],
      manifest: {
        name: 'Sedi Fitness App',
        short_name: 'SediFit',
        description: 'Your personal AI fitness coach',
        theme_color: '#F9E8F0',
        background_color: '#FFF9F5',
        display: 'standalone',
        icons: [
          {
            src: 'sedi_body_map.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'sedi_body_map.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    })
  ],
})
