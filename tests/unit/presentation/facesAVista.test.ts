import { describe, expect, it } from 'vitest';
import { criarCubo, estaMontado, girar } from '../../../src/domain/cubo';
import { NIVEIS } from '../../../src/domain/niveis';
import { cuboDoDesenho, facesAVista } from '../../../src/presentation/desenho/facesAVista';

describe('faces à vista no desenho do cubo', () => {
  it('no cubo montado, cada face tem uma cor só', () => {
    expect(facesAVista(criarCubo(2))).toEqual({
      cima: ['cima', 'cima', 'cima', 'cima'],
      frente: ['frente', 'frente', 'frente', 'frente'],
      direita: ['direita', 'direita', 'direita', 'direita'],
    });
  });

  it('girar a camada da direita muda a coluna da direita, na frente e em cima', () => {
    const { cima, frente, direita } = facesAVista(
      girar(criarCubo(2), { eixo: 'x', camada: 1, quartos: 1 }),
    );
    expect(frente).toEqual(['frente', 'cima', 'frente', 'cima']);
    expect(cima).toEqual(['cima', 'tras', 'cima', 'tras']);
    expect(direita).toEqual(['direita', 'direita', 'direita', 'direita']);
  });

  it('girar a camada da frente muda a beirada de cima e da direita que toca nela', () => {
    const { cima, frente, direita } = facesAVista(
      girar(criarCubo(2), { eixo: 'z', camada: 1, quartos: 1 }),
    );
    expect(cima).toEqual(['cima', 'cima', 'direita', 'direita']);
    expect(direita).toEqual(['baixo', 'direita', 'baixo', 'direita']);
    expect(frente).toEqual(['frente', 'frente', 'frente', 'frente']);
  });
});

describe('cubo que ilustra um nível', () => {
  it.each(NIVEIS)('$id aparece embaralhado até ser montado', (nivel) => {
    expect(estaMontado(cuboDoDesenho(nivel, false))).toBe(false);
    expect(estaMontado(cuboDoDesenho(nivel, true))).toBe(true);
  });

  it.each(NIVEIS)('$id tem sempre o mesmo desenho', (nivel) => {
    expect(cuboDoDesenho(nivel, false)).toEqual(cuboDoDesenho(nivel, false));
  });
});
