import { expect, GIRAR_CIMA, GIRAR_ESQUERDA, test } from './apoio';

test('monta o 2×2, guarda o recorde e segue para o 3×3 @todos', async ({ page, jogo }) => {
  await page.goto('/');
  const nivel2 = page.getByRole('link', { name: /^Nível 2/ });
  await expect(nivel2).toContainText('Fechado');
  await page.getByRole('link', { name: 'Jogar o 2×2' }).click();
  await jogo.esperarPronta();
  await jogo.virarOCubo();
  await expect(jogo.tempo).toHaveText('0:00,0');
  await page.goBack();
  await page.getByRole('link', { name: 'Jogar o 2×2' }).click();
  await jogo.esperarPronta();

  await jogo.montarO2x2();
  await expect(page.getByRole('status')).toHaveText('Montado. Este é o seu novo recorde');
  const tempo = await jogo.tempo.textContent();
  await page.waitForTimeout(300);
  await expect(jogo.tempo).toHaveText(tempo ?? '');
  await expect(page.locator('.medidas dd').last()).toHaveText(tempo ?? '');

  await page.getByRole('link', { name: 'Cubo 3×3' }).click();
  await jogo.esperarPronta();
  await page.goBack();
  await page.reload();
  await expect(nivel2).toContainText('Próximo');
  await expect(page.getByRole('link', { name: /^Nível 1/ })).toContainText(tempo ?? '');
});

test('desfaz o giro, mesmo com a camada ainda assentando', async ({ page, jogo }) => {
  await jogo.abrirNivel('2x2');
  await jogo.arrastar(GIRAR_CIMA);
  await jogo.esperarGiros(1);
  await jogo.arrastar(GIRAR_ESQUERDA);
  await page.getByRole('button', { name: 'Desfazer' }).click();
  await jogo.esperarGiros(1);
  await page.waitForTimeout(600);
  await jogo.arrastar(GIRAR_CIMA);
  await expect(jogo.tela).toHaveAttribute('data-etapa', 'montada');
});

test('aceita giros emendados e um toque logo depois da vitória', async ({ page, jogo }) => {
  await jogo.abrirNivel('2x2');
  for (const gesto of [GIRAR_CIMA, GIRAR_CIMA]) {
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
  await jogo.abrirNivel('2x2');
  await jogo.arrastar(GIRAR_CIMA, 3);
  await jogo.esperarGiros(1);
  await jogo.arrastar(GIRAR_CIMA, 3);
  await expect(jogo.tela).toHaveAttribute('data-etapa', 'montada');
});

test('reinicia com outro embaralhamento e o tempo zerado', async ({ page, jogo }) => {
  await jogo.abrirNivel('2x2');
  await jogo.arrastar(GIRAR_ESQUERDA);
  await page.getByRole('button', { name: 'Reiniciar' }).click();
  await jogo.esperarPronta();
  await expect(jogo.tempo).toHaveText('0:00,0');
  await jogo.esperarGiros(0);
  await jogo.montarO2x2();
});

test('pausa com o cubo escondido, também ao trocar de aba', async ({ page, jogo }) => {
  await jogo.abrirNivel('2x2');
  await jogo.arrastar(GIRAR_CIMA);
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

test('com dica também libera o próximo nível, mas sem recorde', async ({ page, jogo }) => {
  await jogo.abrirNivel('2x2');
  await page.getByRole('button', { name: 'Dica' }).click();
  await expect(page.getByRole('status')).toContainText('camada acesa');
  await jogo.montarO2x2();
  await expect(page.getByRole('status')).toHaveText('Montado com dica, sem valer recorde');
  await page.getByRole('link', { name: 'Níveis' }).click();
  await expect(page.getByRole('link', { name: /^Nível 1/ })).toContainText('Com dica');
  await expect(page.getByRole('link', { name: /^Nível 2/ })).toContainText('Próximo');
});

test('quem pede menos movimento também joga e recebe dica', async ({ page, jogo }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await jogo.abrirNivel('2x2');
  await page.getByRole('button', { name: 'Dica' }).click();
  await jogo.montarO2x2();
});

test('gira pelo teclado, com Shift ao contrário', async ({ page, jogo, hasTouch }) => {
  test.skip(hasTouch, 'O teclado é do computador');
  await jogo.abrirNivel('2x2');
  for (const [indice, tecla] of ['e', 'Shift+E', 'c', 'c'].entries()) {
    await page.keyboard.press(tecla);
    await jogo.esperarGiros(indice + 1);
  }
  await expect(jogo.tela).toHaveAttribute('data-etapa', 'montada');
});

test.describe('do 3×3 em diante', () => {
  test.use({ montados: 3 });

  test('em um notebook baixo, os atalhos cabem ao lado do cubo', async ({
    page,
    jogo,
    hasTouch,
  }) => {
    test.skip(hasTouch, 'O teclado é do computador');
    await page.setViewportSize({ width: 1366, height: 650 });
    await jogo.abrirNivel('5x5');
    await expect(page.getByText('Viram o cubo inteiro')).toBeInViewport({ ratio: 1 });
  });

  test('monta o 5×5, o último, arrastando a camada da ponta @todos', async ({ page, jogo }) => {
    await page.goto('/');
    await jogo.abrirNivel('5x5');
    await jogo.arrastar(GIRAR_CIMA);
    await expect(jogo.tela).toHaveAttribute('data-etapa', 'montada');
    await page.getByRole('link', { name: 'Ver os níveis' }).click();
    await expect(page.getByRole('link', { name: /^Nível 4/ })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await expect(page.locator('.lista-de-niveis [data-estado="montado"]')).toHaveCount(4);
    // Voltar não abre de novo a partida que acabou.
    await page.goBack();
    await expect(page.locator('.tela-niveis')).toBeVisible();
  });

  test('monta o 3×3 pelo teclado', async ({ page, jogo, hasTouch }) => {
    test.skip(hasTouch, 'O teclado é do computador');
    await jogo.abrirNivel('3x3');
    // O sorteio fixo pede quatro meias-voltas: frente, cima, frente e cima.
    for (const [indice, tecla] of [...'ffccffcc'].entries()) {
      await page.keyboard.press(tecla);
      await jogo.esperarGiros(indice + 1);
    }
    await expect(jogo.tela).toHaveAttribute('data-etapa', 'montada');
  });

  test('o número antes da letra gira a camada de dentro', async ({ page, jogo, hasTouch }) => {
    test.skip(hasTouch, 'O teclado é do computador');
    await jogo.abrirNivel('5x5');
    for (const [indice, tecla] of ['3', 'c', '3', 'Shift+C'].entries()) {
      await page.keyboard.press(tecla);
      if (indice % 2 === 1) await jogo.esperarGiros((indice + 1) / 2);
    }
    // O que falta está na camada de fora: só ela monta o cubo.
    await expect(jogo.tela).toHaveAttribute('data-etapa', 'jogando');
    await page.keyboard.press('Shift+C');
    await expect(jogo.tela).toHaveAttribute('data-etapa', 'montada');
  });
});
