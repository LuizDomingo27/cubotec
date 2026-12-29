import { expect, test, VOLTAR_BAIXO, VOLTAR_ESQUERDA } from './apoio';

test('monta o nível 1, guarda o recorde e segue para o nível 2 @todos', async ({ page, jogo }) => {
  await page.goto('/');
  await expect(page.locator('.chamada .quantos')).toHaveText('0/32');
  await page.getByRole('link', { name: 'Jogar o nível 1 do 2×2' }).click();
  await jogo.esperarPronta();
  await jogo.virarOCubo();
  await expect(jogo.tempo).toHaveText('0:00,0');
  await page.goBack();
  await page.getByRole('link', { name: /Linguagens 1 giro/ }).click();
  await jogo.esperarPronta();

  await jogo.arrastar(VOLTAR_ESQUERDA);
  await expect(page.getByRole('status')).toHaveText('Montado. Este é o seu novo recorde');
  const tempo = await jogo.tempo.textContent();
  await page.waitForTimeout(300);
  await expect(jogo.tempo).toHaveText(tempo ?? '');
  await expect(page.locator('.medidas dd').last()).toHaveText(tempo ?? '');

  await page.getByRole('link', { name: 'Nível 2' }).click();
  await jogo.esperarPronta();
  await page.goBack();
  await page.reload();
  await expect(page.locator('.chamada .quantos')).toHaveText('1/32');
  await expect(page.getByRole('link', { name: /Linguagens 1 giro/ })).toContainText(tempo ?? '');
});

test.describe('nível 3 do 2×2, já aberto', () => {
  test.use({ montados: 2 });

  test('desfaz o giro, mesmo com a camada ainda assentando', async ({ page, jogo }) => {
    await jogo.abrirNivel('2x2-3');
    await jogo.arrastar(VOLTAR_ESQUERDA);
    await jogo.esperarGiros(1);
    await jogo.arrastar(VOLTAR_BAIXO);
    await page.getByRole('button', { name: 'Desfazer' }).click();
    await jogo.esperarGiros(1);
    await page.waitForTimeout(600);
    await jogo.arrastar(VOLTAR_BAIXO);
    await jogo.esperarGiros(2);
    await jogo.arrastar(VOLTAR_ESQUERDA);
    await expect(jogo.tela).toHaveAttribute('data-etapa', 'montada');
  });

  test('aceita giros emendados e um toque logo depois da vitória', async ({ page, jogo }) => {
    await jogo.abrirNivel('2x2-3');
    for (const gesto of [VOLTAR_ESQUERDA, VOLTAR_BAIXO, VOLTAR_ESQUERDA]) {
      await jogo.arrastar(gesto);
      await page.waitForTimeout(60);
    }
    await jogo.arrastar([
      [70, 90],
      [130, 50],
    ]);
    await expect(jogo.tela).toHaveAttribute('data-etapa', 'montada');
  });

  test('um peteleco gira só um quarto de volta', async ({ jogo }) => {
    await jogo.abrirNivel('2x2-3');
    const petelecos = [VOLTAR_ESQUERDA, VOLTAR_BAIXO, VOLTAR_ESQUERDA];
    for (const [indice, gesto] of petelecos.entries()) {
      await jogo.arrastar(gesto, 3);
      if (indice < 2) await jogo.esperarGiros(indice + 1);
    }
    await expect(jogo.tela).toHaveAttribute('data-etapa', 'montada');
  });

  test('reinicia com outro embaralhamento e o tempo zerado', async ({ page, jogo }) => {
    await jogo.abrirNivel('2x2-3');
    await jogo.arrastar(VOLTAR_BAIXO);
    await page.getByRole('button', { name: 'Reiniciar' }).click();
    await jogo.esperarPronta();
    await expect(jogo.tempo).toHaveText('0:00,0');
    await jogo.esperarGiros(0);
    await jogo.arrastar(VOLTAR_ESQUERDA);
    await jogo.esperarGiros(1);
    await jogo.arrastar(VOLTAR_BAIXO);
    await jogo.esperarGiros(2);
    await jogo.arrastar(VOLTAR_ESQUERDA);
    await expect(jogo.tela).toHaveAttribute('data-etapa', 'montada');
  });

  test('pausa com o cubo escondido, também ao trocar de aba', async ({ page, jogo }) => {
    await jogo.abrirNivel('2x2-3');
    await jogo.arrastar(VOLTAR_ESQUERDA);
    await jogo.esperarGiros(1);
    await page.getByRole('button', { name: 'Pausar' }).click();
    await expect(page.locator('.cubo')).toBeHidden();
    const parado = await jogo.tempo.textContent();
    await page.waitForTimeout(400);
    await expect(jogo.tempo).toHaveText(parado ?? '');
    await page.getByRole('button', { name: 'Continuar' }).click();
    await expect(page.locator('.cubo')).toBeVisible();

    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { value: true, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await expect(jogo.tela).toHaveAttribute('data-etapa', 'pausada');
  });
});

test('a dica leva à vitória, libera o próximo nível e não vale recorde', async ({ page, jogo }) => {
  await jogo.abrirNivel('2x2-1');
  await page.getByRole('button', { name: 'Dica' }).click();
  await expect(page.getByRole('status')).toContainText('camada acesa');
  await jogo.arrastar(VOLTAR_ESQUERDA);
  await expect(page.getByRole('status')).toHaveText('Montado com dica, sem valer recorde');
  await page.getByRole('link', { name: 'Níveis' }).click();
  await expect(page.getByRole('link', { name: /Linguagens 1 giro/ })).toContainText('Com dica');
  await expect(page.getByRole('link', { name: /Bancos 2 giros/ })).toBeVisible();
});

test('quem pede menos movimento também joga e recebe dica', async ({ page, jogo }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await jogo.abrirNivel('2x2-1');
  await page.getByRole('button', { name: 'Dica' }).click();
  await jogo.arrastar(VOLTAR_ESQUERDA);
  await expect(jogo.tela).toHaveAttribute('data-etapa', 'montada');
});

test('gira pelo teclado, com Shift ao contrário', async ({ page, jogo, hasTouch }) => {
  test.skip(hasTouch, 'O teclado é do computador');
  await jogo.abrirNivel('2x2-1');
  await page.keyboard.press('c');
  await jogo.esperarGiros(1);
  await page.keyboard.press('Shift+C');
  await jogo.esperarGiros(2);
  await page.keyboard.press('Shift+E');
  await expect(jogo.tela).toHaveAttribute('data-etapa', 'montada');
});

test.describe('do 3×3 em diante', () => {
  test.use({ montados: 24 });

  test('em um notebook baixo, os atalhos cabem ao lado do cubo', async ({
    page,
    jogo,
    hasTouch,
  }) => {
    test.skip(hasTouch, 'O teclado é do computador');
    await page.setViewportSize({ width: 1366, height: 650 });
    await jogo.abrirNivel('5x5-1');
    await expect(page.getByText('Viram o cubo inteiro')).toBeInViewport({ ratio: 1 });
  });

  test('monta o 3×3 arrastando a camada da ponta @todos', async ({ page, jogo }) => {
    await jogo.abrirNivel('3x3-1');
    await jogo.arrastar(VOLTAR_ESQUERDA);
    await expect(jogo.tela).toHaveAttribute('data-etapa', 'montada');
    await page.getByRole('link', { name: 'Níveis' }).click();
    await expect(page.getByRole('list', { name: 'Níveis do cubo 3×3' })).toBeVisible();
  });

  test('o número antes da letra gira a camada de dentro', async ({ page, jogo, hasTouch }) => {
    test.skip(hasTouch, 'O teclado é do computador');
    await jogo.abrirNivel('5x5-1');
    for (const [indice, tecla] of ['3', 'e', '3', 'Shift+E'].entries()) {
      await page.keyboard.press(tecla);
      if (indice % 2 === 1) await jogo.esperarGiros((indice + 1) / 2);
    }
    // O embaralhamento foi na camada de fora: só ela monta o cubo.
    await expect(jogo.tela).toHaveAttribute('data-etapa', 'jogando');
    await page.keyboard.press('Shift+E');
    await expect(jogo.tela).toHaveAttribute('data-etapa', 'montada');
  });
});

test.describe('no nível 7', () => {
  test.use({ montados: 6 });

  test('quem monta escolhe entre o Mestre e o próximo tamanho', async ({ page, jogo }) => {
    await jogo.abrirNivel('2x2-7');
    // Petelecos: são 8 giros, e cada passo do gesto espera um quadro do cubo.
    for (let feitos = 0; feitos < 8; feitos += 2) {
      await jogo.arrastar(VOLTAR_BAIXO, 3);
      await jogo.esperarGiros(feitos + 1);
      await jogo.arrastar(VOLTAR_ESQUERDA, 3);
      await jogo.esperarGiros(feitos + 2);
    }
    await expect(page.getByRole('link', { name: 'Mestre' })).toBeVisible();
    await page.getByRole('link', { name: 'Cubo 3×3' }).click();
    await jogo.esperarPronta();
    await expect(page.getByRole('img', { name: 'Nível 1 de 8' })).toBeVisible();
  });
});
