import { describe, expect, it } from 'vitest';
import { FACES } from '../../../src/domain/cubo';
import {
  buscarNivel,
  NIVEIS,
  niveisDoTamanho,
  nivelQueLibera,
  proximosNiveis,
  TAMANHOS,
} from '../../../src/domain/niveis';
import { nivel } from '../../apoio/niveis';

describe('níveis', () => {
  it.each([
    [2, [1, 2, 3, 4, 5, 6, 8, 11]],
    [3, [1, 2, 3, 4, 6, 8, 12, 20]],
    [4, [1, 2, 3, 4, 6, 10, 16, 40]],
    [5, [1, 2, 3, 4, 6, 12, 20, 60]],
  ])('os 8 níveis do tamanho %i embaralham com os giros combinados', (tamanho, giros) => {
    expect(niveisDoTamanho(tamanho).map((cada) => cada.giros)).toEqual(giros);
  });

  it('são 32, do menor ao maior tamanho', () => {
    expect(NIVEIS).toHaveLength(32);
    expect(TAMANHOS).toEqual([2, 3, 4, 5]);
    expect(NIVEIS.at(-1)?.id).toBe('5x5-8');
  });

  it('mostram as 8 coleções em cada tamanho, na mesma ordem', () => {
    const nomes = (tamanho: number) => niveisDoTamanho(tamanho).map(({ colecao }) => colecao.nome);
    expect(nomes(2)).toEqual([
      'Linguagens',
      'Bancos',
      'Empresas',
      'IAs',
      'Mais linguagens',
      'Mais bancos',
      'Mais empresas',
      'Mais IAs',
    ]);
    expect(nomes(5)).toEqual(nomes(2));
  });

  it('usam 48 tecnologias, sem repetir nenhuma no mesmo tamanho', () => {
    const tecnologias = niveisDoTamanho(3).flatMap(({ colecao }) =>
      FACES.map((face) => colecao.tecnologias[face]),
    );
    expect(new Set(tecnologias).size).toBe(48);
  });

  it('são achados pelo identificador', () => {
    expect(buscarNivel('4x4-3')).toMatchObject({ tamanho: 4, numero: 3 });
  });

  it.each(['', '2x2-0', '2x2-9', '6x6-1', '__proto__'])('não acha o nível "%s"', (id) => {
    expect(buscarNivel(id)).toBeNull();
  });
});

describe('caminho entre os níveis', () => {
  it('cada nível libera o seguinte, e o 7 libera também o próximo tamanho', () => {
    expect(nivelQueLibera(nivel('2x2-1'))).toBeNull();
    expect(nivelQueLibera(nivel('2x2-8'))).toBe(nivel('2x2-7'));
    expect(nivelQueLibera(nivel('3x3-1'))).toBe(nivel('2x2-7'));
    expect(nivelQueLibera(nivel('3x3-2'))).toBe(nivel('3x3-1'));
  });

  it.each([
    ['2x2-1', ['2x2-2']],
    ['2x2-7', ['2x2-8', '3x3-1']],
    ['2x2-8', ['3x3-1']],
    ['5x5-7', ['5x5-8']],
    ['5x5-8', []],
  ])('depois do %s, oferece %j', (id, proximos) => {
    expect(proximosNiveis(nivel(id)).map((cada) => cada.id)).toEqual(proximos);
  });
});
