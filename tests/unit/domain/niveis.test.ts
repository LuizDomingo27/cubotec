import { describe, expect, it } from 'vitest';
import { FACES } from '../../../src/domain/cubo';
import { buscarNivel, NIVEIS, nivelSeguinte } from '../../../src/domain/niveis';

describe('níveis', () => {
  it('sobe de 1 a 11 giros nos 8 níveis do 2×2', () => {
    expect(NIVEIS.map(({ giros }) => giros)).toEqual([1, 2, 3, 4, 5, 6, 8, 11]);
    expect(NIVEIS.every(({ tamanho }) => tamanho === 2)).toBe(true);
  });

  it('alterna as coleções de linguagens e de bancos', () => {
    expect(NIVEIS.slice(0, 3).map(({ colecao }) => colecao.nome)).toEqual([
      'Linguagens',
      'Bancos',
      'Linguagens',
    ]);
  });

  it('põe uma tecnologia diferente em cada face', () => {
    for (const { colecao } of NIVEIS) {
      expect(new Set(FACES.map((face) => colecao.tecnologias[face])).size).toBe(6);
    }
  });

  it('acha o nível pelo identificador', () => {
    expect(buscarNivel('2x2-3')?.numero).toBe(3);
  });

  it.each(['', '2x2-0', '2x2-9', '3x3-1', '__proto__'])('não acha o nível "%s"', (id) => {
    expect(buscarNivel(id)).toBeNull();
  });

  it('segue do nível 7 para o Mestre, e nada vem depois dele', () => {
    const setimo = buscarNivel('2x2-7');
    const mestre = setimo && nivelSeguinte(setimo);
    expect(mestre?.id).toBe('2x2-8');
    expect(mestre && nivelSeguinte(mestre)).toBeNull();
  });
});
