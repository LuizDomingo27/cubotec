import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  build: {
    // Fontes embutidas no CSS são bloqueadas por public/_headers e pesam para quem não as usa.
    assetsInlineLimit: 0,
    // O Three.js sozinho passa do aviso padrão. Ele só é baixado para a tela de jogo.
    chunkSizeWarningLimit: 700,
  },
  test: { include: ['tests/unit/**/*.test.ts'] },
});
