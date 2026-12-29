import { describe, expect, it } from 'vitest';
import {
  criarCubo,
  EIXOS,
  embaralhar,
  estaMontado,
  girar,
  QUARTOS,
  type Cubo,
} from '../../../src/domain/cubo';
import { buscarNivel, NIVEIS, nivelQueLibera, proximoNivel } from '../../../src/domain/niveis';
import { nivelDoTamanho } from '../../apoio/niveis';
import { sorteioComSemente } from '../../apoio/sorteio';

describe('níveis', () => {
  it('o tamanho do cubo é o nível', () => {
    const resumo = NIVEIS.map(({ id, numero, tamanho }) => [id, numero, tamanho]);
    expect(resumo).toEqual([
      ['2x2', 1, 2],
      ['3x3', 2, 3],
      ['4x4', 3, 4],
      ['5x5', 4, 5],
    ]);
  });

  it('todos embaralham por completo, a partir do primeiro', () => {
    expect(NIVEIS.map(({ giros }) => giros)).toEqual([11, 20, 40, 60]);
  });

  it.each(NIVEIS)('o $id nunca sai a um giro de ficar montado', ({ tamanho, giros }) => {
    for (let semente = 1; semente <= 60; semente++) {
      const { cubo } = embaralhar(criarCubo(tamanho), giros, sorteioComSemente(semente));
      expect(depoisDeUmGiro(cubo).some(estaMontado)).toBe(false);
    }
  });

  it('são achados pelo identificador', () => {
    expect(buscarNivel('4x4')).toMatchObject({ tamanho: 4, numero: 3 });
  });

  it.each(['', '2x2-1', '6x6', '3x4', '__proto__'])('não acha o nível "%s"', (id) => {
    expect(buscarNivel(id)).toBeNull();
  });

  it('cada um libera o seguinte, até o 5×5', () => {
    expect(nivelQueLibera(nivelDoTamanho(2))).toBeNull();
    expect(nivelQueLibera(nivelDoTamanho(3))).toBe(nivelDoTamanho(2));
    expect(proximoNivel(nivelDoTamanho(2))).toBe(nivelDoTamanho(3));
    expect(proximoNivel(nivelDoTamanho(5))).toBeNull();
  });
});

function depoisDeUmGiro(cubo: Cubo): Cubo[] {
  return EIXOS.flatMap((eixo) =>
    Array.from({ length: cubo.tamanho }).flatMap((_, camada) =>
      QUARTOS.map((quartos) => girar(cubo, { eixo, camada, quartos })),
    ),
  );
}
