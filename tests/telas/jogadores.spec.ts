import type { Page } from '@playwright/test';
import { expect, test } from './apoio';

test.use({ montados: 3 });

test('cada jogador tem os próprios níveis, e a tabela compara os tempos', async ({
  page,
  jogo,
}) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Jogador: Jogador 1. Trocar' }).click();
  await page.getByLabel('Novo jogador').fill('  Bia ');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await page.getByRole('link', { name: 'Jogar o 2×2' }).click();
  await jogo.esperarPronta();
  await jogo.montarO2x2();

  await page.goto('/#/tempos');
  await page.reload();
  const nivel1 = page.locator('.tempos-do-nivel').first();
  await expect(nivel1.getByRole('listitem')).toHaveText([/^1Bia0:\d\d,\d$/, '2Jogador 11:00,0']);
  await expect(page.locator('.tempos-do-nivel').nth(3)).toContainText('Sem tempo');

  await page.goto('/#/jogadores');
  await page.getByRole('button', { name: /^Jogador 1/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nível 4 5×5');
});

test('a tela de níveis diz de quem é o progresso', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Jogador 1 montou 3 de 4')).toBeVisible();
  await entrarComo(page, 'Bia');
  await expect(page.getByText('Bia montou 0 de 4')).toBeVisible();
});

test('no computador, um quadro ao lado mostra quem está jogando', async ({ page, hasTouch }) => {
  test.skip(hasTouch, 'No celular, ele repetiria a lista de jogadores');
  const quadro = page.locator('.quadro-do-jogador');
  await page.goto('/#/tempos');
  await expect(quadro).toContainText('Jogador 1');
  await expect(quadro).toContainText('3/4');
  await entrarComo(page, 'Bia');
  await page.goto('/#/jogadores');
  await expect(quadro).toContainText('Bia');
  await expect(quadro).toContainText('0/4');
});

test('troca o apelido e recusa o que já existe', async ({ page }) => {
  await entrarComo(page, 'Bia');
  await page.goto('/#/jogadores');
  await page.getByRole('button', { name: 'Editar Bia' }).click();
  const apelido = page.getByLabel('Apelido', { exact: true });
  await expect(apelido).toBeFocused();
  await apelido.fill('jogador 1');
  await apelido.press('Enter');
  await expect(page.getByText('Já tem alguém com esse apelido')).toBeVisible();
  await apelido.fill('Beatriz');
  await apelido.press('Enter');
  await expect(page.getByRole('button', { name: 'Editar Beatriz' })).toBeFocused();
});

test('remover pede confirmação e apaga os tempos junto', async ({ page }) => {
  await entrarComo(page, 'Bia');
  await page.goto('/#/jogadores');
  await page.getByRole('button', { name: 'Editar Jogador 1' }).click();
  await page.getByRole('button', { name: 'Remover' }).click();
  await expect(page.getByRole('alertdialog')).toContainText('Não dá para desfazer');
  await page.getByRole('button', { name: 'Cancelar' }).click();
  await expect(page.getByRole('button', { name: 'Editar Jogador 1' })).toBeVisible();

  const tempos = () => page.evaluate(() => localStorage.getItem('cubotec:progresso:2:1'));
  expect(await tempos()).not.toBeNull();
  await page.getByRole('button', { name: 'Remover' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Remover' }).click();
  await expect(page.getByRole('list').getByRole('listitem')).toHaveCount(1);
  expect(await tempos()).toBeNull();
  // Quem ficou sozinho não pode sair.
  await page.getByRole('button', { name: 'Editar Bia' }).click();
  await expect(page.getByRole('button', { name: 'Remover' })).toHaveCount(0);
});

async function entrarComo(page: Page, apelido: string): Promise<void> {
  await page.goto('/#/jogadores');
  await page.getByLabel('Novo jogador').fill(apelido);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByText('Comece por aqui')).toBeVisible();
}
