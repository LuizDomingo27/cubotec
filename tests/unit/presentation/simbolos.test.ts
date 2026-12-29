import { expect, it } from 'vitest';
import { BANCOS, LINGUAGENS } from '../../../src/domain/colecoes';
import { SIMBOLOS } from '../../../src/presentation/cubo3d/simbolos';

it.each([LINGUAGENS, BANCOS])('as 6 tecnologias de $nome têm cores diferentes', (colecao) => {
  const cores = Object.values(colecao.tecnologias).map((nome) => SIMBOLOS[nome].cor);
  expect(new Set(cores).size).toBe(6);
});
