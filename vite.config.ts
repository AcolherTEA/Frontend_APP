import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
// /api vai para a API Spring Boot (docker compose up -d postgres redis api), na mesma origem do site.
const proxy = { '/api': process.env.API_PROXY_TARGET ?? 'http://localhost:8080' };
export default defineConfig({ plugins: [react(), tailwindcss()], server: { proxy }, preview: { proxy } });
