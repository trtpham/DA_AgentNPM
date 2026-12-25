import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react-swc';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const api = process.env.API_URL ?? 'http://localhost:4000';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: { name: 'BookHub', short_name: 'BookHub', lang: 'vi', theme_color: '#1f4f4a', background_color: '#f4f6f4', icons: [{ src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml' }] },
      workbox: { navigateFallbackDenylist: [/^\/(api|covers|quan-tri|socket\.io)/] },
    }),
  ],
  server: { proxy: { '/api': api, '/covers': api, '/socket.io': { target: api, ws: true } } },
});
