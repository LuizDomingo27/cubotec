import { describe, expect, it } from 'vitest';
import { criarCubo, embaralhar, estaMontado, girar, type Giro } from '../../../src/domain/cubo';
import { proximoGiroCerto } from '../../../src/domain/dica';
import { sorteioComSemente } from '../../apoio/sorteio';

const DIREITA: Giro = { eixo: 'x', camada: 1, quartos: 1 };
const CIMA: Giro = { eixo: 'y', camada: 1, quartos: 1 };
const aplicar = (giros: readonly Giro[]) => giros.reduce(girar, criarCubo(2));

describe('dica', () => {
  it('aponta o giro que monta o cubo quando falta só um', () => {
    const dica = proximoGiroCerto(aplicar([DIREITA]), [DIREITA]);
    expect(dica && estaMontado(girar(aplicar([DIREITA]), dica))).toBe(true);
  });

  it('manda voltar o giro errado do jogador', () => {
    const feitos: Giro[] = [DIREITA, CIMA, { eixo: 'z', camada: 1, quartos: 1 }];
    expect(proximoGiroCerto(aplicar(feitos), feitos)).toEqual({
      eixo: 'z',
      camada: 1,
      quartos: -1,
    });
  });

  it('junta giros seguidos da mesma camada em um só', () => {
    const feitos: Giro[] = [DIREITA, CIMA, { ...DIREITA }, { ...DIREITA }];
    expect(proximoGiroCerto(aplicar(feitos), feitos)).toEqual({ ...DIREITA, quartos: 2 });
  });

  it('não tem o que indicar no cubo montado', () => {
    expect(proximoGiroCerto(criarCubo(2), [])).toBeNull();
  });

  it.each([
    [2, 11],
    [3, 20],
    [4, 40],
    [5, 60],
  ])('monta o Mestre do tamanho %i só seguindo as dicas', (tamanho, quantidade) => {
    for (const semente of [1, 2, 3]) {
      const { cubo, giros } = embaralhar(
        criarCubo(tamanho),
        quantidade,
        sorteioComSemente(semente),
      );
      let atual = cubo;
      const feitos = [...giros];
      for (let passo = 0; passo < quantidade && !estaMontado(atual); passo++) {
        const dica = proximoGiroCerto(atual, feitos);
        if (!dica) break;
        atual = girar(atual, dica);
        feitos.push(dica);
      }
      expect(estaMontado(atual)).toBe(true);
    }
  });
});
