import react from '@vitejs/plugin-react-swc';
import { defineConfig } from 'vite';

const api = process.env.API_URL ?? 'http://localhost:4000';

export default defineConfig({
  base: '/quan-tri/',
  plugins: [react()],
  build: { chunkSizeWarningLimit: 1_500 },
  server: { proxy: { '/api': api, '/covers': api } },
});
