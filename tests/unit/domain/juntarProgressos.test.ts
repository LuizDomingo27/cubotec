import { expect, it } from 'vitest';
import { juntarProgressos } from '../../../src/domain/progresso';

it('fica com todos os níveis e com o menor tempo de cada um', () => {
  const naMemoria = new Map([
    ['2x2', 8_000],
    ['3x3', null],
    ['4x4', null],
  ]);
  const noAparelho = new Map([
    ['2x2', 9_000],
    ['3x3', 7_000],
    ['5x5', 6_000],
  ]);
  expect(Object.fromEntries(juntarProgressos(naMemoria, noAparelho))).toEqual({
    '2x2': 8_000,
    '3x3': 7_000,
    '4x4': null,
    '5x5': 6_000,
  });
});
