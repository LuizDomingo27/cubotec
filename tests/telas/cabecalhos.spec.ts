import { expect, test } from '@playwright/test';

test('o site sai com os cabeçalhos de segurança', async ({ request }) => {
  const resposta = await request.get('/');
  const cabecalhos = resposta.headers();
  expect(cabecalhos['content-security-policy']).toContain("default-src 'none'");
  expect(cabecalhos['content-security-policy']).toContain("frame-ancestors 'none'");
  expect(cabecalhos['x-content-type-options']).toBe('nosniff');
  expect(cabecalhos['referrer-policy']).toBe('no-referrer');
});

test('o site pode ser instalado e se atualiza sozinho', async ({ request }) => {
  const manifesto = await request.get('/manifest.webmanifest');
  expect(manifesto.headers()['content-type']).toContain('application/manifest+json');
  // O `as` é porque json() não tem tipo. Se o formato mudar, o teste falha logo abaixo.
  const { icons } = (await manifesto.json()) as { icons: { src: string }[] };
  expect(icons).not.toHaveLength(0);
  for (const { src } of icons) {
    expect((await request.get(src)).headers()['content-type']).toBe('image/png');
  }
  // Guardado pelo navegador, o trabalhador velho seguraria a versão velha do jogo.
  const trabalhador = await request.get('/sw.js');
  expect(trabalhador.headers()['cache-control']).toBe('no-cache');
});
