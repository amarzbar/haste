import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    // `bun run dev` alongside `bun run start` (port 3014) gets the real API
    proxy: { '/api': 'http://localhost:3014' },
  },
});
