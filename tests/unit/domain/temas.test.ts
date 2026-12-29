import { expect, it } from 'vitest';
import { FACES } from '../../../src/domain/cubo';
import { buscarTema, TEMAS } from '../../../src/domain/temas';

it('são 8 temas, com 48 tecnologias sem repetir nenhuma', () => {
  const tecnologias = TEMAS.flatMap((tema) => FACES.map((face) => tema.tecnologias[face]));
  expect(TEMAS).toHaveLength(8);
  expect(new Set(tecnologias).size).toBe(48);
});

it('cada tema é achado pelo identificador, que fica guardado no aparelho', () => {
  expect(TEMAS.map(({ id }) => id)).toEqual([
    'linguagens',
    'bancos',
    'empresas',
    'ias',
    'mais-linguagens',
    'mais-bancos',
    'mais-empresas',
    'mais-ias',
  ]);
  expect(buscarTema('bancos')?.nome).toBe('Bancos');
});

it.each(['', 'Bancos', '__proto__', null, 7])('não acha o tema %j', (id) => {
  expect(buscarTema(id)).toBeNull();
});
