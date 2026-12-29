import type { Page } from '@playwright/test';
import { expect, test, VOLTAR_BAIXO, VOLTAR_ESQUERDA } from './apoio';

test.describe('som e vibração', () => {
  test.use({ montados: 2 });

  test('o giro vibra, e silenciar vale também depois de recarregar', async ({ page, jogo }) => {
    await page.addInitScript(() => {
      const vibracoes: unknown[] = [];
      Object.assign(window, { vibracoes });
      navigator.vibrate = (padrao) => vibracoes.push(padrao) > 0;
    });
    const vibracoes = () => page.evaluate<unknown>('vibracoes');
    await jogo.abrirNivel('2x2-3');
    expect(await vibracoes()).toEqual([]);
    await jogo.arrastar(VOLTAR_ESQUERDA);
    await jogo.esperarGiros(1);
    await expect.poll(vibracoes).toHaveLength(1);

    await page.getByRole('button', { name: 'Silenciar' }).click();
    await page.reload();
    await jogo.esperarPronta();
    await expect(page.getByRole('button', { name: 'Ligar o som' })).toBeVisible();
    await jogo.arrastar(VOLTAR_ESQUERDA);
    await jogo.esperarGiros(1);
    await jogo.arrastar(VOLTAR_BAIXO);
    await jogo.esperarGiros(2);
    expect(await vibracoes()).toEqual([]);
  });
});

test.describe('sem internet', () => {
  test.use({ serviceWorkers: 'allow', montados: 1 });

  test('o jogo guardado abre, joga e guarda o recorde', async ({ page, jogo, context }) => {
    await page.goto('/');
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => null));
    await context.setOffline(true);
    await page.reload();
    await page.getByRole('link', { name: /Linguagens 1 giro/ }).click();
    await jogo.esperarPronta();
    await jogo.arrastar(VOLTAR_ESQUERDA);
    await expect(page.getByRole('status')).toHaveText('Montado. Este é o seu novo recorde');
    await page.reload();
    await expect(jogo.tela).toBeVisible();
  });
});

test.describe('convite para instalar', () => {
  test('espera o primeiro nível montado', async ({ page, jogo }) => {
    await page.goto('/');
    await oferecerInstalacao(page);
    await expect(page.getByRole('button', { name: 'Instalar' })).toHaveCount(0);
    await page.getByRole('link', { name: 'Jogar o nível 1 do 2×2' }).click();
    await jogo.esperarPronta();
    await jogo.arrastar(VOLTAR_ESQUERDA);
    await expect(jogo.tela).toHaveAttribute('data-etapa', 'montada');
    await page.getByRole('link', { name: 'Níveis' }).click();
    await page.getByRole('button', { name: 'Instalar' }).click();
    await expect(page.getByRole('button', { name: 'Instalar' })).toHaveCount(0);
    expect(await page.evaluate('pedidos')).toBe(1);
  });

  test.describe('no iPhone', () => {
    test.use({ montados: 1 });

    test('explica o caminho, e dispensar vale para sempre', async ({ page }) => {
      await page.addInitScript(() => {
        Object.defineProperties(navigator, {
          standalone: { value: false },
          maxTouchPoints: { value: 5 },
        });
      });
      await page.goto('/');
      await expect(page.getByText('Adicionar à Tela de Início')).toBeVisible();
      await page.getByRole('button', { name: 'Entendi' }).click();
      await page.reload();
      await expect(page.locator('.chamada .quantos')).toHaveText('1/32');
      await expect(page.getByText('Adicionar à Tela de Início')).toHaveCount(0);
    });
  });
});

/** O Chrome só faz este pedido em um perfil de verdade: aqui, o teste faz no lugar dele. */
async function oferecerInstalacao(page: Page): Promise<void> {
  await page.evaluate(() => {
    const janela = Object.assign(window, { pedidos: 0 });
    const prompt = () => {
      janela.pedidos++;
      return Promise.resolve();
    };
    dispatchEvent(Object.assign(new Event('beforeinstallprompt'), { prompt }));
  });
}
