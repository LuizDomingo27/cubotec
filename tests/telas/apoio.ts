import { expect, test as base, type Page } from '@playwright/test';
import type { Giro } from '../../src/domain/cubo';
import { NIVEIS } from '../../src/domain/niveis';

type Ponto = readonly [x: number, y: number];
export type Gesto = readonly [de: Ponto, para: Ponto];

/**
 * Quartos de volta, medidos a partir do centro do cubo. Com o sorteio fixo, o 2×2 monta
 * com dois da camada de cima, e o 5×5, com um.
 */
export const GIRAR_CIMA: Gesto = [
  [-138, -58],
  [-24, -14],
];
export const GIRAR_ESQUERDA: Gesto = [
  [-98, 62],
  [-98, -68],
];
/** As faces de cada eixo com o cubo como ele abre: a da camada zero e a da última. */
const TECLAS_DO_EIXO = { x: ['E', 'D'], y: ['B', 'C'], z: ['T', 'F'] } as const;
const RITMO_DAS_TECLAS_MS = 80;
const FORA_DO_CUBO: Gesto = [
  [-120, -170],
  [-60, -170],
];

export class Jogo {
  constructor(private readonly page: Page) {}

  async abrirNivel(id: string): Promise<void> {
    await this.page.goto(`/#/nivel/${id}`);
    await this.esperarPronta();
  }

  async esperarPronta(): Promise<void> {
    await expect(this.tela).toHaveAttribute('data-etapa', 'pronta');
  }

  get tela() {
    return this.page.locator('.tela-de-jogo');
  }

  get tempo() {
    return this.page.getByRole('timer');
  }

  /** Arrasta com o dedo onde há toque, e com o mouse no computador. */
  async arrastar([de, para]: Gesto, passos = 14): Promise<void> {
    const caixa = await this.page.locator('.cubo').boundingBox();
    if (!caixa) throw new Error('O cubo não está na tela');
    const escala = Math.min(caixa.width, caixa.height) / 375;
    const naTela = ([x, y]: Ponto) => ({
      x: caixa.x + caixa.width / 2 + x * escala,
      y: caixa.y + caixa.height / 2 + y * escala,
    });
    const [inicio, fim] = [naTela(de), naTela(para)];
    const caminho = Array.from({ length: passos }, (_, i) => ({
      x: inicio.x + ((fim.x - inicio.x) * (i + 1)) / passos,
      y: inicio.y + ((fim.y - inicio.y) * (i + 1)) / passos,
    }));
    const temToque = await this.page.evaluate(() => navigator.maxTouchPoints > 0);
    await (temToque ? this.comODedo(inicio, caminho) : this.comOMouse(inicio, caminho));
  }

  /** Com o sorteio fixo, meia-volta da camada de cima basta. */
  async montarO2x2(): Promise<void> {
    await this.arrastar(GIRAR_CIMA);
    await this.esperarGiros(1);
    await this.arrastar(GIRAR_CIMA);
    await expect(this.tela).toHaveAttribute('data-etapa', 'montada');
  }

  /** Faz os giros pelas teclas, em um ritmo que o servidor aceita. */
  async girarPeloTeclado(giros: readonly Giro[], tamanho: number): Promise<void> {
    for (const { eixo, camada, quartos } of giros) {
      const deCima = camada >= tamanho / 2;
      const profundidade = deCima ? tamanho - 1 - camada : camada;
      const letra = TECLAS_DO_EIXO[eixo][deCima ? 1 : 0];
      const aoContrario = deCima === quartos > 0;
      for (let vez = 0; vez < Math.abs(quartos); vez++) {
        if (profundidade > 0) await this.page.keyboard.press(String(profundidade + 1));
        await this.page.keyboard.press(aoContrario ? `Shift+${letra}` : letra);
        await this.page.waitForTimeout(RITMO_DAS_TECLAS_MS);
      }
    }
  }

  virarOCubo(): Promise<void> {
    return this.arrastar(FORA_DO_CUBO);
  }

  /** Espera o giro terminar de assentar e entrar na contagem. */
  async esperarGiros(quantidade: number): Promise<void> {
    await expect(this.page.locator('.medidas dd').first()).toHaveText(String(quantidade));
  }

  private async comOMouse(inicio: Coordenada, caminho: Coordenada[]): Promise<void> {
    const { mouse } = this.page;
    await mouse.move(inicio.x, inicio.y);
    await mouse.down();
    for (const { x, y } of caminho) {
      await mouse.move(x, y);
      await this.page.waitForTimeout(14);
    }
    await mouse.up();
  }

  private async comODedo(inicio: Coordenada, caminho: Coordenada[]): Promise<void> {
    const cdp = await this.page.context().newCDPSession(this.page);
    const tocar = (type: 'touchStart' | 'touchMove' | 'touchEnd', touchPoints: Coordenada[]) =>
      cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
    await tocar('touchStart', [inicio]);
    for (const ponto of caminho) {
      await tocar('touchMove', [ponto]);
      await this.page.waitForTimeout(14);
    }
    await tocar('touchEnd', []);
    await cdp.detach();
  }
}

interface Coordenada {
  readonly x: number;
  readonly y: number;
}

/** Constante porque o Three.js também sorteia: uma sequência sairia diferente a cada vez. */
const SORTEIO = 0.9;

/**
 * Todo teste de tela começa com sorteio fixo e falha se a página registrar um erro.
 * `montados` é quantos níveis o jogador já montou, na ordem da lista.
 */
export const test = base.extend<{ jogo: Jogo; montados: number; errosEsperados: boolean }>({
  montados: [0, { option: true }],
  errosEsperados: [false, { option: true }],
  jogo: [
    async ({ page, montados, errosEsperados }, usar) => {
      const erros: string[] = [];
      page.on('pageerror', (erro) => erros.push(erro.message));
      page.on('console', (mensagem) => {
        if (mensagem.type() === 'error') erros.push(mensagem.text());
      });
      const recordes = NIVEIS.slice(0, montados).map(({ id }) => [id, 60_000]);
      await page.addInitScript(
        ({ sorteio, progresso }) => {
          Math.random = () => sorteio;
          if (progresso && localStorage.length === 0) {
            localStorage.setItem('cubotec:progresso:2:1', progresso);
          }
        },
        {
          sorteio: SORTEIO,
          progresso: montados > 0 && JSON.stringify(Object.fromEntries(recordes)),
        },
      );
      await usar(new Jogo(page));
      if (!errosEsperados) expect(erros).toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
