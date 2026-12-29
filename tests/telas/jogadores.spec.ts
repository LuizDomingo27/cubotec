import type { Page } from '@playwright/test';
import { expect, test, VOLTAR_ESQUERDA } from './apoio';

test.use({ montados: 3 });

test('cada jogador tem os próprios níveis, e a tabela compara os tempos', async ({
  page,
  jogo,
}) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Jogador: Jogador 1. Trocar' }).click();
  await page.getByLabel('Novo jogador').fill('  Bia ');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.locator('.chamada .quantos')).toHaveText('0/32');
  await page.getByRole('link', { name: 'Jogar o nível 1 do 2×2' }).click();
  await jogo.esperarPronta();
  await jogo.arrastar(VOLTAR_ESQUERDA);
  await expect(jogo.tela).toHaveAttribute('data-etapa', 'montada');

  await page.goto('/#/tempos/2x2');
  await page.reload();
  const nivel1 = page.locator('.tempos-do-nivel').first();
  await expect(nivel1.getByRole('listitem')).toHaveText([/^1Bia0:\d\d,\d$/, '2Jogador 11:00,0']);
  await expect(page.locator('.tempos-do-nivel').nth(3)).toContainText('Sem tempo');

  await page.goto('/#/jogadores');
  await page.getByRole('button', { name: /^Jogador 1/ }).click();
  await expect(page.locator('.chamada .quantos')).toHaveText('3/32');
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

  const tempos = () => page.evaluate(() => localStorage.getItem('cubotec:progresso:1'));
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
  await expect(page.locator('.chamada .quantos')).toHaveText('0/32');
}
