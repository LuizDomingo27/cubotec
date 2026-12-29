import { expect, test } from './apoio';

test('o site sai com os cabeçalhos de segurança', async ({ request }) => {
  const resposta = await request.get('/');
  const cabecalhos = resposta.headers();
  expect(cabecalhos['content-security-policy']).toContain("default-src 'none'");
  expect(cabecalhos['content-security-policy']).toContain("frame-ancestors 'none'");
  expect(cabecalhos['x-content-type-options']).toBe('nosniff');
  expect(cabecalhos['referrer-policy']).toBe('no-referrer');
});
