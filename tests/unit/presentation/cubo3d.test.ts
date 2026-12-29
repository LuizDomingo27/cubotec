import { Quaternion } from 'three';
import { describe, expect, it } from 'vitest';
import { criarCubo, estaMontado, girar, giroContrario, type Giro } from '../../../src/domain/cubo';
import { acharPecasTortas } from '../../../src/presentation/cubo3d/alinhamento';
import {
  acabouDeEncaixar,
  giroFeito,
  quartoMaisProximo,
  QUARTO_DE_VOLTA,
  type CamadaEmGiro,
} from '../../../src/presentation/cubo3d/camadaEmGiro';
import { avancarMola } from '../../../src/presentation/cubo3d/mola';
import { eixoDoLado, rotacao } from '../../../src/presentation/cubo3d/orientacao';

const GRAU = Math.PI / 180;

describe('camada em giro', () => {
  it('encaixa quando chega ao novo lugar, e não quando volta ao antigo', () => {
    const indo = camada({ angulo: 80 * GRAU, alvo: QUARTO_DE_VOLTA });
    expect(acabouDeEncaixar(indo)).toBe(false);
    expect(acabouDeEncaixar({ ...indo, angulo: 85 * GRAU })).toBe(true);
    expect(acabouDeEncaixar({ ...indo, angulo: 85 * GRAU, avisaEncaixe: false })).toBe(false);
    expect(acabouDeEncaixar(camada({ angulo: 2 * GRAU, alvo: 0 }))).toBe(false);
  });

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

it('a mola do embaralhamento mais rápido também chega ao alvo, sem disparar', () => {
  const rapida = { resposta: 0.015, amortecimento: 1 };
  const { valor, parou } = avancarMola({ valor: 0, velocidade: 0 }, 1, rapida, 1 / 30);
  expect(valor).toBeCloseTo(1, 2);
  expect(parou).toBe(true);
});

describe('peças tortas', () => {
  const [direita, esquerda, cima] = [
    { eixo: 'x', camada: 2, quartos: -1 },
    { eixo: 'x', camada: 0, quartos: 1 },
    { eixo: 'y', camada: 2, quartos: -1 },
  ] as const satisfies readonly Giro[];

  it('acha o centro que ficou girado no próprio lugar, no cubo montado', () => {
    // Sequência conhecida do 3×3: só vira o centro de cima, meia-volta.
    const metade = [
      cima,
      direita,
      esquerda,
      cima,
      cima,
      giroContrario(direita),
      giroContrario(esquerda),
    ];
    const montado = [...metade, ...metade].reduce(girar, criarCubo(3));
    expect(estaMontado(montado)).toBe(true);
    const tortas = acharPecasTortas(montado);
    expect(tortas).toHaveLength(1);
    expect(tortas[0]?.lugar).toEqual({ x: 0, y: 1, z: 0 });
    expect(tortas[0]?.giro.angleTo(new Quaternion())).toBeCloseTo(Math.PI);
  });

  it('não acha nenhuma quando o cubo só foi virado por inteiro', () => {
    const virado = [0, 1, 2]
      .map((camada) => ({ eixo: 'z', camada, quartos: 1 }) as const)
      .reduce(girar, criarCubo(3));
    expect(acharPecasTortas(virado)).toEqual([]);
  });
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
    avisaEncaixe: true,
    aoParar: () => undefined,
    ...parte,
  };
}
