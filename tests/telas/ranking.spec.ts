import type { Page } from '@playwright/test';
import { NIVEIS } from '../../src/domain/niveis';
import { lerGiros } from '../../src/domain/notacao';
import { lerCampos } from '../../src/shared/lerCampos';
import { montarPorOutroCaminho } from '../apoio/montagem';
import { expect, GIRAR_CIMA, test } from './apoio';

const API = '**/api/v1';
const VAZIO = { niveis: NIVEIS.map(({ id }) => ({ nivel: id, melhores: [], meu: null })) };
/** Meia-volta da camada de cima: monta com dois arrastos. */
const PARTIDA = { partida: 'a'.repeat(32), embaralhamento: 'y12' };

test('entra, monta o cubo do servidor, aparece na tabela e sai sem deixar rastro', async ({
  page,
  jogo,
  hasTouch,
}) => {
  test.skip(hasTouch, 'Montar um cubo embaralhado de verdade é pelo teclado');
  await page.goto('/#/ranking');
  await page.getByRole('button', { name: 'Entrar no ranking' }).click();
  await expect(page.getByText('Você está no ranking')).toBeVisible();

  const sorteio = page.waitForResponse('**/api/v1/partidas');
  await page.goto('/#/nivel/2x2');
  const embaralhamento = lerCampos(await (await sorteio).json())?.get('embaralhamento');
  await jogo.esperarPronta();
  await expect(page.getByRole('status')).toContainText('Vale para o ranking');
  await jogo.girarPeloTeclado(
    montarPorOutroCaminho(lerGiros(String(embaralhamento), 2) ?? [], 2),
    2,
  );
  await expect(jogo.tela).toHaveAttribute('data-etapa', 'montada');
  await expect(page.getByText('1º lugar no ranking')).toBeVisible();
  const tempo = await jogo.tempo.textContent();

  await page.goto('/#/ranking');
  const primeiro = page.locator('.tempos-do-nivel').first().getByRole('listitem');
  await expect(primeiro).toHaveText(`1Jogador 1Você${tempo}`);
  await page.getByRole('button', { name: 'Sair do ranking' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Sair do ranking' }).click();
  await expect(page.getByText('o ranking apagou os seus dados')).toBeVisible();
  await expect(primeiro).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Entrar no ranking' })).toBeVisible();
});

test('a tabela cheia cabe na tela, com a linha do jogador depois dos dez @todos', async ({
  page,
}) => {
  const melhores = Array.from({ length: 10 }, (_, indice) => ({
    apelido: 'W'.repeat(16),
    tempo: 3_600_000 + indice,
  }));
  const meu = { lugar: 12_345, apelido: 'W'.repeat(16), tempo: 7_200_000 };
  await fingirInscricao(page);
  await page.route(`${API}/ranking`, (rota) =>
    rota.fulfill({ json: { niveis: NIVEIS.map(({ id }) => ({ nivel: id, melhores, meu })) } }),
  );
  await page.goto('/#/ranking');
  await expect(page.locator('[data-distante=true]')).toHaveCount(NIVEIS.length);
  await expect(page.locator('[data-distante=true]').first()).toContainText('12345');
  // innerWidth não serve: no celular, ele cresce junto com o que passa da tela.
  const largura = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(largura).toBeLessThanOrEqual(page.viewportSize()?.width ?? 0);
  // O tempo nunca some, por maior que seja o apelido.
  for (const linha of await page.locator('.tempos-do-nivel li').all()) {
    const [fora, dentro] = [await linha.boundingBox(), await linha.locator('.tempo').boundingBox()];
    const fim = (caixa: typeof fora) => (caixa?.x ?? 0) + (caixa?.width ?? 0);
    expect(fim(dentro)).toBeLessThanOrEqual(fim(fora));
  }
});

test('trocar de tabela não empilha: voltar sai da tela', async ({ page }) => {
  await page.route(`${API}/ranking`, (rota) => rota.fulfill({ json: VAZIO }));
  await page.goto('/');
  await page.getByRole('link', { name: 'Tempos' }).click();
  await page.getByRole('link', { name: 'Ranking' }).click();
  await expect(page.getByText('Ninguém ainda')).toHaveCount(NIVEIS.length);
  await page.goBack();
  await expect(page.locator('.tela-niveis')).toBeVisible();
});

test('remover o jogador do aparelho também tira do ranking', async ({ page }) => {
  await fingirInscricao(page);
  await page.route(`${API}/jogadores/eu`, (rota) => rota.fulfill({ status: 204 }));
  await page.goto('/#/jogadores');
  await page.getByLabel('Novo jogador').fill('Bia');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await page.goto('/#/jogadores');
  await page.getByRole('button', { name: 'Editar Jogador 1' }).click();
  await page.getByRole('button', { name: 'Remover' }).click();
  const confirmacao = page.getByRole('alertdialog');
  await expect(confirmacao).toContainText('aqui e no ranking');
  const saida = page.waitForRequest((pedido) => pedido.method() === 'DELETE');
  await confirmacao.getByRole('button', { name: 'Remover' }).click();
  expect((await saida).url()).toContain('/jogadores/eu');
});

test.describe('sem contato com o servidor', () => {
  test.use({ errosEsperados: true });

  test('a tela explica e deixa tentar de novo', async ({ page }) => {
    await page.route(`${API}/**`, (rota) => rota.abort());
    await page.goto('/#/ranking');
    await expect(page.getByText('Sem contato com o ranking')).toBeVisible();
    await page.getByRole('button', { name: 'Entrar no ranking' }).click();
    await expect(page.getByText('Confira a internet e tente de novo')).toBeVisible();
    await page.unroute(`${API}/**`);
    await page.route(`${API}/ranking`, (rota) => rota.fulfill({ json: VAZIO }));
    await page.getByRole('button', { name: 'Tentar de novo' }).click();
    await expect(page.getByText('Ninguém ainda')).toHaveCount(NIVEIS.length);
  });

  test('joga com um cubo do aparelho, e avisa antes de começar', async ({ page, jogo }) => {
    await fingirInscricao(page);
    await page.route(`${API}/**`, (rota) => rota.abort());
    await jogo.abrirNivel('2x2');
    await expect(page.getByRole('status')).toContainText('O tempo fica só neste aparelho');
    await jogo.montarO2x2();
    await expect(page.getByRole('status')).toHaveText('Montado. Este é o seu novo recorde');
  });

  test('a vitória que não chegou pode ser enviada de novo', async ({ page, jogo }) => {
    await fingirInscricao(page);
    await page.route(`${API}/partidas`, (rota) => rota.fulfill({ status: 201, json: PARTIDA }));
    await page.route(`${API}/vitorias`, (rota) => rota.abort());
    await jogo.abrirNivel('2x2');
    await jogo.arrastar(GIRAR_CIMA);
    await jogo.esperarGiros(1);
    await jogo.arrastar(GIRAR_CIMA);
    await expect(page.getByText('Sem contato com o ranking')).toBeVisible();
    await page.unroute(`${API}/vitorias`);
    await page.route(`${API}/vitorias`, (rota) =>
      rota.fulfill({ json: { lugar: 7, recorde: 1_000 } }),
    );
    await page.getByRole('button', { name: 'Enviar de novo' }).click();
    await expect(page.getByText('7º lugar no ranking, com 0:01,0')).toBeVisible();
  });
});

/** O aparelho já guarda a chave de quem entrou no ranking em outro dia. */
async function fingirInscricao(page: Page): Promise<void> {
  const inscricao = { id: 'a'.repeat(48), chave: 'b'.repeat(48), apelidoVisto: 'Jogador 1' };
  await page.addInitScript(
    (valor) => {
      if (!localStorage.getItem('cubotec:ranking:1')) {
        localStorage.setItem('cubotec:ranking:1', valor);
      }
    },
    JSON.stringify({ 1: inscricao }),
  );
}
