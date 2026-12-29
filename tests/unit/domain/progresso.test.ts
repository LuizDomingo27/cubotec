import { describe, expect, it } from 'vitest';
import { ehMestre, NIVEIS } from '../../../src/domain/niveis';
import {
  estaLiberado,
  nivelSugerido,
  PROGRESSO_VAZIO,
  registrarVitoria,
  type Progresso,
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

  it('o nível 7 libera o próximo tamanho, sem precisar do Mestre', () => {
    const ate7 = montar(['2x2-1', '2x2-2', '2x2-3', '2x2-4', '2x2-5', '2x2-6', '2x2-7']);
    expect(estaLiberado(ate7, nivel('2x2-8'))).toBe(true);
    expect(estaLiberado(ate7, nivel('3x3-1'))).toBe(true);
    expect(estaLiberado(ate7, nivel('3x3-2'))).toBe(false);
    expect(nivelSugerido(ate7).id).toBe('3x3-1');
  });

  it('sugere os Mestres que faltam só depois de todos os outros níveis', () => {
    const semMestres = NIVEIS.filter((cada) => !ehMestre(cada)).map(({ id }) => id);
    expect(nivelSugerido(montar(semMestres)).id).toBe('2x2-8');
    expect(nivelSugerido(montar([...semMestres, '2x2-8'])).id).toBe('3x3-8');
    expect(nivelSugerido(montar(NIVEIS.map(({ id }) => id))).id).toBe('5x5-8');
  });
});

function montar(ids: readonly string[]): Progresso {
  return new Map(ids.map((id) => [id, 1_000]));
}
