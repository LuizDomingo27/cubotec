import { describe, expect, it } from 'vitest';
import {
  adesivosDaFace,
  criarCubo,
  embaralhar,
  estaMontado,
  girar,
  giroContrario,
  SorteioInvalidoError,
  type Cubo,
  type Giro,
} from '../../../src/domain/cubo';

describe('criarCubo', () => {
  it.each([
    [2, 8],
    [3, 26],
    [4, 56],
    [5, 98],
  ])('cria o cubo de tamanho %i com %i peças, já montado', (tamanho, quantidadeDePecas) => {
    const cubo = criarCubo(tamanho);

    expect(cubo.pecas).toHaveLength(quantidadeDePecas);
    expect(estaMontado(cubo)).toBe(true);
  });

  it.each([1, 6, 2.5, Number.NaN])('recusa o tamanho %d', (tamanho) => {
    expect(() => criarCubo(tamanho)).toThrow('tamanho');
  });
});

describe('girar', () => {
  it('desmonta o cubo com um giro e monta de novo com o giro contrário', () => {
    const montado = criarCubo(3);

    const girado = girar(montado, { eixo: 'x', camada: 2, quartos: 1 });
    const desfeito = girar(girado, { eixo: 'x', camada: 2, quartos: -1 });

    expect(estaMontado(girado)).toBe(false);
    expect(estaMontado(desfeito)).toBe(true);
  });

  it('leva os adesivos da frente para cima quando a direita gira no sentido horário', () => {
    const girado = girar(criarCubo(2), { eixo: 'x', camada: 1, quartos: -1 });

    const emCima = adesivosDaFace(girado, 'cima');

    expect(emCima.filter((face) => face === 'frente')).toHaveLength(2);
    expect(emCima.filter((face) => face === 'cima')).toHaveLength(2);
  });

  it('considera montado o cubo que só foi virado por inteiro', () => {
    const virado = [0, 1].reduce(
      (cubo, camada) => girar(cubo, { eixo: 'y', camada, quartos: 1 }),
      criarCubo(2),
    );

    expect(estaMontado(virado)).toBe(true);
  });

  // Sequências conhecidas do cubo mágico: repetidas 6 vezes, voltam ao início.
  it.each([2, 3])("volta a montar o cubo de tamanho %i com (R U R' U') seis vezes", (tamanho) => {
    const ultima = tamanho - 1;
    const sequencia: Giro[] = [
      { eixo: 'x', camada: ultima, quartos: -1 },
      { eixo: 'y', camada: ultima, quartos: -1 },
      { eixo: 'x', camada: ultima, quartos: 1 },
      { eixo: 'y', camada: ultima, quartos: 1 },
    ];

    const porRepeticao = repetir(criarCubo(tamanho), sequencia, 6);

    expect(porRepeticao).toEqual([false, false, false, false, false, true]);
  });

  it('volta a montar o 3×3 com (R2 U2) seis vezes', () => {
    const sequencia: Giro[] = [
      { eixo: 'x', camada: 2, quartos: 2 },
      { eixo: 'y', camada: 2, quartos: 2 },
    ];

    const porRepeticao = repetir(criarCubo(3), sequencia, 6);

    expect(porRepeticao).toEqual([false, false, false, false, false, true]);
  });

  it.each([-1, 2, 0.5])('recusa a camada %d no cubo 2×2', (camada) => {
    expect(() => girar(criarCubo(2), { eixo: 'x', camada, quartos: 1 })).toThrow('camada');
  });
});

/** Repete a sequência e anota, a cada volta, se o cubo ficou montado. */
function repetir(inicial: Cubo, sequencia: readonly Giro[], vezes: number): boolean[] {
  let cubo = inicial;
  return Array.from({ length: vezes }, () => {
    cubo = sequencia.reduce(girar, cubo);
    return estaMontado(cubo);
  });
}

describe('embaralhar', () => {
  it('nunca entrega o cubo montado, com qualquer sorteio', () => {
    const montadosPorAcaso = Array.from({ length: 300 }, (_, semente) => {
      const quantidade = 1 + (semente % 8);
      return embaralhar(criarCubo(2), quantidade, sorteioComSemente(semente)).cubo;
    }).filter(estaMontado);

    expect(montadosPorAcaso).toHaveLength(0);
  });

  it('não entrega o cubo montado quando os giros sorteados se completam', () => {
    // Meia-volta em x e em y, três vezes, devolve o 2×2 ao início.
    const { cubo, giros } = embaralhar(criarCubo(2), 6, sorteioEmCiclo([0, 0, 0.9]));

    expect(giros).toHaveLength(6);
    expect(estaMontado(cubo)).toBe(false);
  });

  it.each([1, -0.1, Number.NaN])('recusa o sorteio que devolve %d', (sorteado) => {
    expect(() => embaralhar(criarCubo(2), 1, () => sorteado)).toThrow(SorteioInvalidoError);
  });

  it('faz a quantidade pedida de giros, sem repetir o eixo em seguida', () => {
    const { giros } = embaralhar(criarCubo(3), 20, sorteioComSemente(7));

    const eixosRepetidos = giros.filter((giro, i) => giro.eixo === giros[i - 1]?.eixo);

    expect(giros).toHaveLength(20);
    expect(eixosRepetidos).toHaveLength(0);
  });

  it('pode ser desfeito pelos giros contrários, do último para o primeiro', () => {
    const { cubo, giros } = embaralhar(criarCubo(3), 12, sorteioComSemente(42));

    const desfeito = giros.toReversed().map(giroContrario).reduce(girar, cubo);

    expect(estaMontado(desfeito)).toBe(true);
  });

  it.each([0, -1, 1.5])('recusa a quantidade %d', (quantidade) => {
    expect(() => embaralhar(criarCubo(2), quantidade, () => 0)).toThrow('quantidade');
  });
});

function sorteioEmCiclo(valores: readonly number[]): () => number {
  let chamadas = 0;
  return () => valores[chamadas++ % valores.length] ?? 0;
}

/** Sorteio repetível (mulberry32), para o teste não depender do acaso. */
function sorteioComSemente(semente: number): () => number {
  let estado = semente;
  return () => {
    estado = (estado + 0x6d2b79f5) | 0;
    let t = Math.imul(estado ^ (estado >>> 15), 1 | estado);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
