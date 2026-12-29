import { describe, expect, it } from 'vitest';
import {
  estaLiberado,
  nivelSugerido,
  PROGRESSO_VAZIO,
  registrarVitoria,
} from '../../../src/domain/progresso';
import { nivel } from '../../apoio/niveis';

const valendo = (tempo: number) => ({ tempo, usouDica: false });
const comDica = (tempo: number) => ({ tempo, usouDica: true });

describe('progresso', () => {
  it('começa só com o nível 1 liberado', () => {
    expect(estaLiberado(PROGRESSO_VAZIO, nivel(1))).toBe(true);
    expect(estaLiberado(PROGRESSO_VAZIO, nivel(2))).toBe(false);
    expect(nivelSugerido(PROGRESSO_VAZIO).numero).toBe(1);
  });

  it('libera o próximo nível e guarda o recorde na primeira vitória', () => {
    const { progresso, novoRecorde } = registrarVitoria(PROGRESSO_VAZIO, nivel(1), valendo(9_400));
    expect(novoRecorde).toBe(true);
    expect(progresso.get('2x2-1')).toBe(9_400);
    expect(estaLiberado(progresso, nivel(2))).toBe(true);
    expect(nivelSugerido(progresso).numero).toBe(2);
  });

  it('só troca o recorde por um tempo menor', () => {
    const primeira = registrarVitoria(PROGRESSO_VAZIO, nivel(1), valendo(9_000)).progresso;
    const pior = registrarVitoria(primeira, nivel(1), valendo(9_000));
    const melhor = registrarVitoria(primeira, nivel(1), valendo(8_999));
    expect([pior.novoRecorde, pior.progresso.get('2x2-1')]).toEqual([false, 9_000]);
    expect([melhor.novoRecorde, melhor.progresso.get('2x2-1')]).toEqual([true, 8_999]);
  });

  it('com dica, libera o próximo nível sem valer recorde', () => {
    const { progresso, novoRecorde } = registrarVitoria(PROGRESSO_VAZIO, nivel(1), comDica(500));
    expect(novoRecorde).toBe(false);
    expect(progresso.get('2x2-1')).toBeNull();
    expect(estaLiberado(progresso, nivel(2))).toBe(true);
  });

  it('a vitória com dica não apaga o recorde que já existia', () => {
    const antes = registrarVitoria(PROGRESSO_VAZIO, nivel(1), valendo(9_000)).progresso;
    expect(registrarVitoria(antes, nivel(1), comDica(10)).progresso.get('2x2-1')).toBe(9_000);
  });

  it('com tudo montado, sugere o Mestre', () => {
    const tudo = [1, 2, 3, 4, 5, 6, 7, 8].reduce(
      (atual, numero) => registrarVitoria(atual, nivel(numero), valendo(1)).progresso,
      PROGRESSO_VAZIO,
    );
    expect(nivelSugerido(tudo).numero).toBe(8);
  });
});
