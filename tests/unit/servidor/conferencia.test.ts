import { describe, expect, it } from 'vitest';
import { conferirPartida, MAXIMO_DE_GIROS } from '../../../servidor/domain/conferencia';
import { criarCubo, embaralhar, giroContrario, type Giro } from '../../../src/domain/cubo';
import { montarPorOutroCaminho } from '../../apoio/montagem';
import { sorteioComSemente } from '../../apoio/sorteio';

const { giros: EMBARALHAMENTO } = embaralhar(criarCubo(2), 11, sorteioComSemente(3));
const MONTAGEM = montarPorOutroCaminho(EMBARALHAMENTO, 2);
const VITORIA = {
  tamanho: 2,
  embaralhamento: EMBARALHAMENTO,
  giros: MONTAGEM,
  tempo: 30_000,
  /** Quanto passou no servidor desde que ele sorteou o cubo. */
  decorrido: 40_000,
};

describe('conferência da partida', () => {
  it('aceita quem montou o cubo em um tempo possível', () => {
    expect(conferirPartida(VITORIA)).toBeNull();
  });

  it('recusa um cubo que não terminou montado', () => {
    expect(conferirPartida({ ...VITORIA, giros: MONTAGEM.slice(0, -3) })).toBe('desmontado');
    expect(conferirPartida({ ...VITORIA, giros: [] })).toBe('desmontado');
  });

  it('recusa quem só repetiu o embaralhamento de trás para a frente', () => {
    const contrarios = EMBARALHAMENTO.toReversed().map(giroContrario);
    expect(conferirPartida({ ...VITORIA, giros: contrarios })).toBe('copiado');
    const vaivem: Giro[] = [
      { eixo: 'x', camada: 0, quartos: 1 },
      { eixo: 'x', camada: 0, quartos: -1 },
    ];
    expect(conferirPartida({ ...VITORIA, giros: [...vaivem, ...contrarios] })).toBe('copiado');
  });

  it('recusa um tempo maior do que o que passou desde o sorteio', () => {
    expect(conferirPartida({ ...VITORIA, tempo: 60_000 })).toBe('tempo');
  });

  it('tolera um relógio um pouco adiantado no aparelho', () => {
    expect(conferirPartida({ ...VITORIA, tempo: 40_500 })).toBeNull();
  });

  it('recusa giros mais rápidos do que uma mão consegue', () => {
    expect(conferirPartida({ ...VITORIA, tempo: 100 })).toBe('tempo');
  });

  it('recusa giros demais, antes de refazer a partida', () => {
    const giro: Giro = { eixo: 'x', camada: 0, quartos: 1 };
    const giros = Array.from({ length: MAXIMO_DE_GIROS + 1 }, () => giro);
    expect(conferirPartida({ ...VITORIA, giros })).toBe('giros');
  });
});
