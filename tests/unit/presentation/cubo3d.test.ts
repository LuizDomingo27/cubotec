import { describe, expect, it } from 'vitest';
import {
  giroFeito,
  quartoMaisProximo,
  QUARTO_DE_VOLTA,
  type CamadaEmGiro,
} from '../../../src/presentation/cubo3d/camadaEmGiro';
import { avancarMola } from '../../../src/presentation/cubo3d/mola';
import { eixoDoLado, rotacao } from '../../../src/presentation/cubo3d/orientacao';

const GRAU = Math.PI / 180;

describe('camada em giro', () => {
  it('volta ao lugar se foi pouco movida e solta parada', () => {
    const solta = camada({ angulo: 30 * GRAU });
    expect(quartoMaisProximo(solta)).toBe(0);
    expect(giroFeito({ ...solta, alvo: 0 })).toBeNull();
  });

  it('completa só um quarto de volta, por mais forte que seja o peteleco', () => {
    expect(quartoMaisProximo(camada({ angulo: 20 * GRAU, velocidade: 90 }))).toBe(QUARTO_DE_VOLTA);
  });

  it.each([
    [1, 1],
    [2, 2],
    [3, -1],
    [-1, -1],
    [-5, -1],
  ] as const)('parada a %i quartos de volta, vale o giro de %i', (quartos, esperado) => {
    const giro = giroFeito(camada({ alvo: quartos * QUARTO_DE_VOLTA }));
    expect(giro).toEqual({ eixo: 'x', camada: 0, quartos: esperado });
  });
});

it('a mola chega ao alvo e para', () => {
  const inicio = { valor: 0, velocidade: 0 };
  const { valor, parou } = avancarMola(inicio, 1, { resposta: 0.26, amortecimento: 1 }, 1);
  expect(valor).toBeCloseTo(1, 2);
  expect(parou).toBe(true);
});

it('as teclas seguem o que está na tela, e não a posição original do cubo', () => {
  expect(eixoDoLado('direita', rotacao('y', 0))).toEqual({ eixo: 'x', sinal: 1 });
  expect(eixoDoLado('direita', rotacao('y', 90 * GRAU))).toEqual({ eixo: 'z', sinal: 1 });
  expect(eixoDoLado('cima', rotacao('x', 180 * GRAU))).toEqual({ eixo: 'y', sinal: -1 });
  expect(eixoDoLado('baixo', rotacao('x', 180 * GRAU))).toEqual({ eixo: 'y', sinal: 1 });
});

function camada(parte: Partial<CamadaEmGiro>): CamadaEmGiro {
  return {
    eixo: 'x',
    camada: 0,
    mola: { resposta: 0.26, amortecimento: 1 },
    angulo: 0,
    velocidade: 0,
    alvo: null,
    proximosAlvos: [],
    podeSegurar: true,
    aoParar: () => undefined,
    ...parte,
  };
}
