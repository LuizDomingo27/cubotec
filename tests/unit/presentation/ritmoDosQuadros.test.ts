import { expect, it } from 'vitest';
import { RitmoDosQuadros } from '../../../src/presentation/cubo3d/ritmoDosQuadros';

it('anda o tempo que passou entre um quadro e outro', () => {
  expect(andar(16, 32, 48)).toEqual([0.016, 0.016, 0.016]);
});

it('não salta quando um quadro sozinho demora, como na volta de outra aba', () => {
  expect(andar(16, 32, 60_032, 60_048)).toEqual([0.016, 0.016, 0.05, 0.016]);
});

it('acompanha o relógio quando o aparelho é sempre lento', () => {
  expect(andar(400, 800, 1_200)).toEqual([0.05, 0.4, 0.4]);
});

/** Os segundos que a animação anda em cada quadro, começando do instante 0. */
function andar(...quadros: number[]): number[] {
  const ritmo = new RitmoDosQuadros();
  ritmo.comecar(0);
  return quadros.map((agora) => ritmo.avancar(agora));
}
