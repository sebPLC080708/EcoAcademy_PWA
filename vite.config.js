import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      // El SW se registra automáticamente
      // autoUpdate = actualiza el SW sin pedir permiso al usuario

      includeAssets: ["favicon.svg", "icons/*.png"],

      manifest: {
        name: "EcoAcademy",
        short_name: "EcoAcademy",
        description:
          "Plataforma digital de educación ecológica y sostenibilidad ambiental",
        theme_color: "#36783f",
        background_color: "#f0f4f0",
        display: "standalone",
        // standalone = se ve como app nativa, sin barra del navegador
        orientation: "portrait",
        scope: "/",
        start_url: "/",
        icons: [
          {
            src: "icons/icon-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "icons/icon-512x512.png",
            sizes: "512x512",
            type: "image/png",
          },
          {
            src: "icons/icon-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable",
            // maskable = el ícono se adapta a diferentes formas en Android
          },
        ],
      },

      workbox: {
        // Workbox es la librería que genera el Service Worker

        // Only precache the app shell (small files). Large images are handled
        // by runtimeCaching below — they don't belong in the install-time cache.
        globPatterns: ["**/*.{js,css,html,ico,png,svg}"],

        runtimeCaching: [
          {
            // Estrategia para llamadas a tu API
            urlPattern: /^https?:\/\/localhost:3000\/api\/.*/i,
            handler: "NetworkFirst",
            // NetworkFirst = intenta internet primero, si falla usa caché
            options: {
              cacheName: "api-cache",
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24, // 24 horas
              },
              networkTimeoutSeconds: 10,
              // Si en 10 segundos no responde, usa caché
            },
          },
          {
            // Estrategia para imágenes
            urlPattern: /\.(?:png|jpg|jpeg|svg|webp)$/,
            handler: "CacheFirst",
            // CacheFirst = usa caché primero, solo va a internet si no está en caché
            options: {
              cacheName: "images-cache",
              expiration: {
                maxEntries: 60,
                maxAgeSeconds: 60 * 60 * 24 * 30, // 30 días
              },
            },
          },
        ],
      },
    }),
  ],
});
