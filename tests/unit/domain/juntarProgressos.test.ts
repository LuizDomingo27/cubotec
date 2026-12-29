import { expect, it } from 'vitest';
import { juntarProgressos } from '../../../src/domain/progresso';

it('fica com todos os níveis e com o menor tempo de cada um', () => {
  const naMemoria = new Map([
    ['2x2-1', 8_000],
    ['2x2-2', null],
    ['2x2-3', null],
  ]);
  const noAparelho = new Map([
    ['2x2-1', 9_000],
    ['2x2-2', 7_000],
    ['2x2-4', 6_000],
  ]);
  expect(Object.fromEntries(juntarProgressos(naMemoria, noAparelho))).toEqual({
    '2x2-1': 8_000,
    '2x2-2': 7_000,
    '2x2-3': null,
    '2x2-4': 6_000,
  });
});
