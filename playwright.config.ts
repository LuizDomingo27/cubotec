import { defineConfig, devices } from '@playwright/test';

const PORTA = 4173;
/** O ranking dos testes começa vazio e não se mistura com o do desenvolvimento. */
const ESTADO = '.wrangler/telas';
const noGitHub = Boolean(process.env['CI']);

/** Os tamanhos são os que o jogo promete: celular em pé e deitado, tablet e computador. */
export default defineConfig({
  testDir: 'tests/telas',
  outputDir: 'test-results',
  fullyParallel: true,
  forbidOnly: noGitHub,
  workers: noGitHub ? 2 : 4,
  // Sem placa de vídeo, cada quadro do cubo demora bem mais.
  timeout: noGitHub ? 120_000 : 30_000,
  expect: { timeout: noGitHub ? 30_000 : 5_000 },
  reporter: noGitHub ? [['github'], ['html', { open: 'never' }]] : 'line',
  use: {
    baseURL: `http://localhost:${PORTA}`,
    // Só o teste sem internet guarda o site no aparelho: nos outros, seria trabalho à toa.
    serviceWorkers: 'block',
    // No computador usa o Chrome já instalado; no GitHub, o que o Playwright baixa.
    // Sem placa de vídeo, o WebGL do GitHub precisa do desenho por software.
    ...(noGitHub
      ? { launchOptions: { args: ['--enable-unsafe-swiftshader'] } }
      : { channel: 'chrome' }),
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'celular', use: celular(375, 812) },
    { name: 'celular-baixo', use: celular(360, 600), grep: /@todos/ },
    { name: 'celular-deitado', use: celular(812, 375), grep: /@todos/ },
    { name: 'tablet', use: celular(768, 1024), grep: /@todos/ },
    {
      name: 'computador',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } },
    },
  ],
  webServer: {
    // O mesmo servidor da Cloudflare, com os cabeçalhos de segurança de public/_headers.
    command: [
      `node -e "fs.rmSync('${ESTADO}', { recursive: true, force: true })"`,
      'npm run build',
      `npm start -- --port ${PORTA} --persist-to ${ESTADO}`,
    ].join(' && '),
    port: PORTA,
    reuseExistingServer: false,
  },
});

function celular(width: number, height: number) {
  return { viewport: { width, height }, hasTouch: true, isMobile: true };
}
