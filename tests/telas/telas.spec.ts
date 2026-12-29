import type { Page } from '@playwright/test';
import { expect, test } from './apoio';

const MENOR_ALVO = 44;

test.describe('com níveis montados', () => {
  test.use({ montados: 26 });

  test('as telas cabem e os botões são fáceis de tocar @todos', async ({ page, jogo }) => {
    await page.goto('/');
    await conferir('.tela-niveis');
    await page.goto('/#/tempos/2x2');
    await conferir('.tela-tempos');
    await page.goto('/#/jogadores');
    await page.getByLabel('Novo jogador').fill('WWWWWWWWWWWWWWWW');
    await page.getByRole('button', { name: 'Entrar' }).click();
    await conferir('.tela-niveis');
    await page.goto('/#/jogadores');
    await page.getByRole('button', { name: 'Editar Jogador 1' }).click();
    await conferir('.tela-jogadores');
    await page.getByRole('button', { name: /^Jogador 1/ }).click();
    await jogo.abrirNivel('5x5-3');
    await conferir('.tela-de-jogo');
    const [altura, janela] = await page.evaluate(() => [
      document.documentElement.scrollHeight,
      innerHeight,
    ]);
    expect(altura).toBeLessThanOrEqual(janela);

    async function conferir(tela: string) {
      await expect(page.locator(tela)).toBeVisible();
      const largura = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
      expect(largura[0]).toBeLessThanOrEqual(largura[1] ?? 0);
      for (const alvo of await page.locator(`${tela} :is(a, button, input):visible`).all()) {
        const caixa = await alvo.boundingBox();
        expect(caixa?.width).toBeGreaterThanOrEqual(MENOR_ALVO);
        expect(caixa?.height).toBeGreaterThanOrEqual(MENOR_ALVO);
        expect((caixa?.x ?? 0) + (caixa?.width ?? 0)).toBeLessThanOrEqual(largura[1] ?? 0);
      }
    }
  });

  test('voltar sai da tela, sem repassar as abas', async ({ page, jogo }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Tempos' }).click();
    for (const aba of ['2×2', '3×3', '4×4']) {
      await page.getByRole('link', { name: aba }).click();
    }
    await expect(page.getByRole('link', { name: '4×4' })).toHaveAttribute('aria-current', 'page');
    await page.goBack();
    await expect(page.locator('.chamada .quantos')).toHaveText('26/32');
    await expect(jogo.tela).toHaveCount(0);
  });
});

test.describe('a letra do jogo', () => {
  const abrir = (page: Page) => page.goto('/', { waitUntil: 'commit' });

  test('chega antes das telas, para nenhum botão sair do lugar', async ({ page }) => {
    await page.route('**/*.woff2', async (rota) => {
      await new Promise((seguir) => setTimeout(seguir, 500));
      await rota.continue();
    });
    await abrir(page);
    await page.waitForSelector('h1');
    expect(await page.evaluate(() => document.fonts.check('1em "Onest Variable"'))).toBe(true);
  });

  test('não segura o jogo quando demora demais', async ({ page }) => {
    await page.route('**/*.woff2', () => undefined);
    await abrir(page);
    await expect(page.locator('.tela-niveis')).toBeVisible();
  });
});

test('tocar na tela já aberta não atrapalha o voltar', async ({ page }) => {
  await page.goto('/#/jogadores');
  await page.getByRole('link', { name: 'Níveis' }).click();
  await expect(page.locator('.tela-niveis')).toBeVisible();
  await page.getByRole('link', { name: 'Níveis' }).click();
  await page.goBack();
  await expect(page.locator('.tela-jogadores')).toBeVisible();
});

test.describe('com tudo montado', () => {
  test.use({ montados: 32 });

  test('nenhum nível aparece como o próximo', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.lista-de-niveis [data-estado="feito"]')).toHaveCount(8);
  });
});

test('o endereço de um nível fechado ou inexistente mostra a lista', async ({ page, jogo }) => {
  for (const id of ['2x2-5', '3x3-1', '9x9-1', '__proto__']) {
    await page.goto(`/#/nivel/${id}`);
    await expect(page.getByRole('list', { name: 'Níveis do cubo 2×2' })).toBeVisible();
  }
  await expect(jogo.tela).toHaveCount(0);
});

test.describe('quando o navegador não ajuda', () => {
  test.use({ errosEsperados: true });

  test('sem 3D, explica e deixa voltar', async ({ page, jogo }) => {
    await page.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = () => null;
    });
    await page.goto('/#/nivel/2x2-1');
    await expect(jogo.tela).toHaveAttribute('data-etapa', 'sem3d');
    await expect(page.getByRole('status')).toContainText('não conseguiu abrir o cubo 3D');
    await page.getByRole('link', { name: 'Níveis' }).click();
    await expect(page.locator('.chamada .quantos')).toBeVisible();
  });

  test('sem armazenamento, avisa que os tempos se perdem', async ({ page, jogo }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get: () => {
          throw new DOMException('bloqueado', 'SecurityError');
        },
      });
    });
    await page.goto('/');
    await expect(page.getByRole('status')).toContainText('não está guardando seus tempos');
    await page.getByRole('link', { name: 'Jogar o nível 1 do 2×2' }).click();
    await jogo.esperarPronta();
  });
});
