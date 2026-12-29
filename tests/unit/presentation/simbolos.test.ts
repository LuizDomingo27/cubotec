import { expect, it } from 'vitest';
import { TEMAS } from '../../../src/domain/temas';
import { SIMBOLOS } from '../../../src/presentation/cubo3d/simbolos';

it.each(TEMAS)('as 6 tecnologias de $nome têm cores diferentes', (tema) => {
  const cores = Object.values(tema.tecnologias).map((nome) => SIMBOLOS[nome].cor);
  expect(new Set(cores).size).toBe(6);
});

it('cada tecnologia tem um desenho só dela', () => {
  const desenhos = Object.values(SIMBOLOS).map(({ tracos }) => tracos);
  expect(new Set(desenhos).size).toBe(48);
});
