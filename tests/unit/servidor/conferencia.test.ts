import { describe, expect, it } from 'vitest';
import { conferirPartida, MAXIMO_DE_GIROS } from '../../../servidor/domain/conferencia';
import { criarCubo, embaralhar, giroContrario, type Giro } from '../../../src/domain/cubo';
import { montarPorOutroCaminho } from '../../apoio/montagem';
import { sorteioComSemente } from '../../apoio/sorteio';

const { giros: EMBARALHAMENTO } = embaralhar(criarCubo(2), 11, sorteioComSemente(3));
const MONTAGEM = montarPorOutroCaminho(EMBARALHAMENTO, 2);
const JOGADA = {
  tamanho: 2,
  embaralhamento: EMBARALHAMENTO,
  giros: MONTAGEM,
  tempo: 30_000,
  /** Quanto passou no servidor desde que ele sorteou o cubo. */
  decorrido: 40_000,
};

describe('conferência da partida', () => {
  it('aceita quem montou o cubo em um tempo possível', () => {
    expect(conferirPartida(JOGADA)).toBeNull();
  });

  it('recusa um cubo que não terminou montado', () => {
    expect(conferirPartida({ ...JOGADA, giros: MONTAGEM.slice(0, -3) })).toBe('desmontado');
    expect(conferirPartida({ ...JOGADA, giros: [] })).toBe('desmontado');
  });

  it('recusa quem só repetiu o embaralhamento de trás para a frente', () => {
    const contrarios = EMBARALHAMENTO.toReversed().map(giroContrario);
    expect(conferirPartida({ ...JOGADA, giros: contrarios })).toBe('copiado');
    const vaivem: Giro[] = [
      { eixo: 'x', camada: 0, quartos: 1 },
      { eixo: 'x', camada: 0, quartos: -1 },
    ];
    expect(conferirPartida({ ...JOGADA, giros: [...vaivem, ...contrarios] })).toBe('copiado');
  });

  it('recusa um tempo maior do que o que passou desde o sorteio', () => {
    expect(conferirPartida({ ...JOGADA, tempo: 60_000 })).toBe('tempo');
  });

  it('tolera um relógio um pouco adiantado no aparelho', () => {
    expect(conferirPartida({ ...JOGADA, tempo: 40_500 })).toBeNull();
  });

  it('recusa giros mais rápidos do que uma mão consegue', () => {
    expect(conferirPartida({ ...JOGADA, tempo: 100 })).toBe('tempo');
  });

  it('recusa giros demais, antes de refazer a partida', () => {
    const giros = Array.from({ length: MAXIMO_DE_GIROS + 1 }, () => MONTAGEM[0] as Giro);
    expect(conferirPartida({ ...JOGADA, giros })).toBe('giros');
  });
});
