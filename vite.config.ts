import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { gerarTrabalhador } from './scripts/gerarTrabalhador.ts';

export default defineConfig({
  plugins: [react(), gerarTrabalhador()],
  // No desenvolvimento, o ranking é o servidor local da Cloudflare: npm start.
  server: { proxy: { '/api': 'http://127.0.0.1:8787' } },
  build: {
    // Fontes embutidas no CSS são bloqueadas por public/_headers e pesam para quem não as usa.
    assetsInlineLimit: 0,
    // O Three.js sozinho passa do aviso padrão. Ele só é baixado para a tela de jogo.
    chunkSizeWarningLimit: 700,
  },
  test: { include: ['tests/{unit,integration}/**/*.test.ts'] },
});
