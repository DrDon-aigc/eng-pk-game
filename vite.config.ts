import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: '单词拔河 PK',
        short_name: '单词拔河',
        description: '面向中小学生和触摸大屏的英语单词拔河 PK 游戏',
        theme_color: '#62b6ff',
        background_color: '#e8f7ff',
        display: 'standalone',
        orientation: 'landscape',
        icons: [
          {
            src: '/pwa-192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: '/pwa-512.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,json}'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
      }
    })
  ]
});
