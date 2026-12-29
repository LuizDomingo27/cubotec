import { expect, it } from 'vitest';
import { formatarTempo } from '../../../src/presentation/formatarTempo';

it.each([
  [0, '0:00,0'],
  [99, '0:00,0'],
  [9_460, '0:09,4'],
  [59_999, '0:59,9'],
  [65_300, '1:05,3'],
  [754_000, '12:34,0'],
])('escreve %d ms como %s', (milissegundos, texto) => {
  expect(formatarTempo(milissegundos)).toBe(texto);
});
