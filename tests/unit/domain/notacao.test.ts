import { describe, expect, it } from 'vitest';
import { criarCubo, embaralhar, type Giro } from '../../../src/domain/cubo';
import { escreverGiros, lerGiros } from '../../../src/domain/notacao';
import { sorteioComSemente } from '../../apoio/sorteio';

describe('notação dos giros', () => {
  it('escreve cada giro com o eixo, a camada e a força', () => {
    const giros: Giro[] = [
      { eixo: 'x', camada: 0, quartos: 1 },
      { eixo: 'y', camada: 4, quartos: -1 },
      { eixo: 'z', camada: 2, quartos: 2 },
    ];
    expect(escreverGiros(giros)).toBe('x0+y4-z22');
    expect(lerGiros('x0+y4-z22', 5)).toEqual(giros);
  });

  it('lê de volta um embaralhamento inteiro', () => {
    const { giros } = embaralhar(criarCubo(5), 60, sorteioComSemente(7));
    expect(lerGiros(escreverGiros(giros), 5)).toEqual(giros);
  });

  it('lê o texto vazio como nenhum giro', () => {
    expect(lerGiros('', 2)).toEqual([]);
  });

  it.each(['x', 'x0', 'w0+', 'x0*', 'x0+ y1-', 'x0+y', 'X0+', 'x-1+'])('recusa "%s"', (texto) => {
    expect(lerGiros(texto, 5)).toBeNull();
  });

  it('recusa uma camada que o cubo não tem', () => {
    expect(lerGiros('x2+', 3)).not.toBeNull();
    expect(lerGiros('x2+', 2)).toBeNull();
  });
});
