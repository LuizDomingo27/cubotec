import type { Page } from '@playwright/test';
import { expect, test } from './apoio';

const MENOR_ALVO = 44;

test.describe('com níveis montados', () => {
  test.use({ montados: 3 });

  test('as telas cabem e os botões são fáceis de tocar @todos', async ({ page, jogo }) => {
    await page.goto('/');
    await conferir('.tela-niveis');
    await page.goto('/#/tempos');
    await conferir('.tela-tempos');
    await page.goto('/#/jogadores');
    await page.getByLabel('Novo jogador').fill('WWWWWWWWWWWWWWWW');
    await page.getByRole('button', { name: 'Entrar' }).click();
    await conferir('.tela-niveis');
    await page.goto('/#/jogadores');
    await page.getByRole('button', { name: 'Editar Jogador 1' }).click();
    await conferir('.tela-jogadores');
    await page.getByRole('button', { name: /^Jogador 1/ }).click();
    await jogo.abrirNivel('5x5');
    await conferir('.tela-de-jogo');
    const [altura, janela] = await page.evaluate(() => [
      document.documentElement.scrollHeight,
      innerHeight,
    ]);
    expect(altura).toBeLessThanOrEqual(janela);

    async function conferir(tela: string) {
      await expect(page.locator(tela)).toBeVisible();
      // innerWidth não serve: no celular, ele cresce junto com o que passa da tela.
      const janela = page.viewportSize()?.width ?? 0;
      const largura = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(largura).toBeLessThanOrEqual(janela);
      for (const alvo of await page.locator(`${tela} :is(a, button, input):visible`).all()) {
        const caixa = await alvo.boundingBox();
        expect(caixa?.width).toBeGreaterThanOrEqual(MENOR_ALVO);
        expect(caixa?.height).toBeGreaterThanOrEqual(MENOR_ALVO);
        expect((caixa?.x ?? 0) + (caixa?.width ?? 0)).toBeLessThanOrEqual(janela);
      }
    }
  });

  test('escolher um nível deixa o botão de jogar à vista @todos', async ({ page }) => {
    await page.goto('/');
    for (const [numero, tamanho] of [
      [3, '4×4'],
      [1, '2×2'],
    ] as const) {
      await page.getByRole('link', { name: `Nível ${numero}` }).click();
      const jogar = page.getByRole('link', { name: `Jogar o ${tamanho}` });
      await expect(jogar).toBeInViewport({ ratio: 1 });
    }
  });

  test('voltar sai da tela, sem repassar os níveis abertos', async ({ page }) => {
    await page.goto('/#/tempos');
    await page.getByRole('link', { name: 'Níveis' }).click();
    for (const numero of [1, 2, 3]) {
      await page.getByRole('link', { name: `Nível ${numero}` }).click();
      await expect(page.getByRole('heading', { level: 1 })).toContainText(`Nível ${numero}`);
    }
    await page.goBack();
    await expect(page.locator('.tela-tempos')).toBeVisible();
  });
});

test('o tema troca os símbolos em todos os níveis e vale na próxima visita', async ({
  page,
  jogo,
}) => {
  await page.goto('/');
  await expect(page.getByRole('radio', { name: /^Linguagens/ })).toBeChecked();
  const desenho = () => page.locator('.ficha .cubo-desenhado').innerHTML();
  const antes = await desenho();
  await page.getByRole('radio', { name: /^Bancos/ }).check();
  expect(await desenho()).not.toBe(antes);
  await page.reload();
  await expect(page.getByRole('radio', { name: /^Bancos/ })).toBeChecked();
  await page.getByRole('link', { name: 'Jogar o 2×2' }).click();
  await jogo.esperarPronta();
  await expect(page.getByRole('img', { name: 'Cubo 2×2, tema Bancos' })).toBeVisible();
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

test('a navegação não cobre o botão de jogar @todos', async ({ page }) => {
  await page.goto('/');
  const jogar = page.getByRole('link', { name: 'Jogar o 2×2' });
  await expect(jogar).toBeInViewport({ ratio: 1 });
  const botao = await jogar.boundingBox();
  const navegacao = await page.getByRole('navigation', { name: 'Telas do jogo' }).boundingBox();
  if (!botao || !navegacao) throw new Error('Falta o botão ou a navegação na tela');
  const separados =
    navegacao.x + navegacao.width <= botao.x || botao.y + botao.height <= navegacao.y;
  expect(separados).toBe(true);
});

test('tocar na tela já aberta não atrapalha o voltar', async ({ page }) => {
  await page.goto('/#/jogadores');
  await page.getByRole('link', { name: 'Níveis' }).click();
  await expect(page.locator('.tela-niveis')).toBeVisible();
  await page.getByRole('link', { name: 'Níveis' }).click();
  await page.goBack();
  await expect(page.locator('.tela-jogadores')).toBeVisible();
});

test('o endereço de um nível fechado diz o que falta para abrir', async ({ page, jogo }) => {
  await page.goto('/#/nivel/4x4');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nível 3 4×4');
  await expect(page.getByText('Monte o 3×3 para abrir')).toBeVisible();
  await expect(page.getByRole('link', { name: /^Jogar/ })).toHaveCount(0);
  await page.getByRole('link', { name: 'Ir para o 2×2' }).click();
  await expect(page.getByRole('link', { name: 'Jogar o 2×2' })).toBeVisible();
  await expect(jogo.tela).toHaveCount(0);
});

test('o endereço de um nível que não existe abre no próximo', async ({ page }) => {
  for (const id of ['2x2-5', '9x9', '__proto__']) {
    await page.goto(`/#/nivel/${id}`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nível 1 2×2');
  }
});

test.describe('quando o navegador não ajuda', () => {
  test.use({ errosEsperados: true });

  test('sem 3D, explica e deixa voltar', async ({ page, jogo }) => {
    await page.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = () => null;
    });
    await page.goto('/#/nivel/2x2');
    await expect(jogo.tela).toHaveAttribute('data-etapa', 'sem3d');
    await expect(page.getByRole('status')).toContainText('não conseguiu abrir o cubo 3D');
    await page.getByRole('link', { name: 'Níveis' }).click();
    await expect(page.locator('.tela-niveis')).toBeVisible();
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
    await page.getByRole('link', { name: 'Jogar o 2×2' }).click();
    await jogo.esperarPronta();
  });
});
