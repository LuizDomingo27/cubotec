import { expect, it } from 'vitest';
import { COLECOES } from '../../../src/domain/colecoes';
import { SIMBOLOS } from '../../../src/presentation/cubo3d/simbolos';

it.each(COLECOES)('as 6 tecnologias de $nome têm cores diferentes', (colecao) => {
  const cores = Object.values(colecao.tecnologias).map((nome) => SIMBOLOS[nome].cor);
  expect(new Set(cores).size).toBe(6);
});

it('cada tecnologia tem um desenho só dela', () => {
  const desenhos = Object.values(SIMBOLOS).map(({ tracos }) => tracos);
  expect(new Set(desenhos).size).toBe(48);
});
