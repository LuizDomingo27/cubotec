import { describe, expect, it } from 'vitest';
import { NIVEIS } from '../../../src/domain/niveis';
import {
  estaLiberado,
  nivelSugerido,
  PROGRESSO_VAZIO,
  registrarVitoria,
  situacaoDoNivel,
  type Progresso,
} from '../../../src/domain/progresso';
import { nivelDoTamanho } from '../../apoio/niveis';

const valendo = (tempo: number) => ({ tempo, usouDica: false });
const comDica = (tempo: number) => ({ tempo, usouDica: true });

describe('progresso', () => {
  it('diz a situação de cada nível, e o que falta para abrir o fechado', () => {
    const progresso: Progresso = new Map([
      ['2x2', 9_400],
      ['3x3', null],
    ]);
    expect(NIVEIS.map((nivel) => situacaoDoNivel(progresso, nivel))).toEqual([
      { estado: 'montado', recorde: 9_400 },
      { estado: 'montado', recorde: null },
      { estado: 'aberto' },
      { estado: 'fechado', chave: nivelDoTamanho(4) },
    ]);
  });

  it('um nível já montado continua aberto, mesmo sem o anterior', () => {
    expect(estaLiberado(new Map([['3x3', 9_400]]), nivelDoTamanho(3))).toBe(true);
  });

  it('começa só com o 2×2 liberado', () => {
    expect(estaLiberado(PROGRESSO_VAZIO, nivelDoTamanho(2))).toBe(true);
    expect(estaLiberado(PROGRESSO_VAZIO, nivelDoTamanho(3))).toBe(false);
    expect(nivelSugerido(PROGRESSO_VAZIO)).toBe(nivelDoTamanho(2));
  });

  it('libera o próximo nível e guarda o recorde na primeira vitória', () => {
    const { progresso, novoRecorde } = registrarVitoria(
      PROGRESSO_VAZIO,
      nivelDoTamanho(2),
      valendo(9_400),
    );
    expect(novoRecorde).toBe(true);
    expect(progresso.get('2x2')).toBe(9_400);
    expect(estaLiberado(progresso, nivelDoTamanho(3))).toBe(true);
    expect(nivelSugerido(progresso)).toBe(nivelDoTamanho(3));
  });

  it('só troca o recorde por um tempo menor', () => {
    const primeira = registrarVitoria(PROGRESSO_VAZIO, nivelDoTamanho(2), valendo(9_000)).progresso;
    const pior = registrarVitoria(primeira, nivelDoTamanho(2), valendo(9_000));
    const melhor = registrarVitoria(primeira, nivelDoTamanho(2), valendo(8_999));
    expect([pior.novoRecorde, pior.progresso.get('2x2')]).toEqual([false, 9_000]);
    expect([melhor.novoRecorde, melhor.progresso.get('2x2')]).toEqual([true, 8_999]);
  });

  it('com dica, libera o próximo nível sem valer recorde', () => {
    const { progresso, novoRecorde } = registrarVitoria(
      PROGRESSO_VAZIO,
      nivelDoTamanho(2),
      comDica(500),
    );
    expect(novoRecorde).toBe(false);
    expect(progresso.get('2x2')).toBeNull();
    expect(estaLiberado(progresso, nivelDoTamanho(3))).toBe(true);
  });

  it('a vitória com dica não apaga o recorde que já existia', () => {
    const antes = registrarVitoria(PROGRESSO_VAZIO, nivelDoTamanho(2), valendo(9_000)).progresso;
    expect(registrarVitoria(antes, nivelDoTamanho(2), comDica(10)).progresso.get('2x2')).toBe(
      9_000,
    );
  });

  it('montar um tamanho não pula o seguinte', () => {
    const progresso = montar(['2x2']);
    expect(NIVEIS.map((cada) => estaLiberado(progresso, cada))).toEqual([true, true, false, false]);
  });

  it('com tudo montado, sugere o último', () => {
    expect(nivelSugerido(montar(NIVEIS.map(({ id }) => id)))).toBe(nivelDoTamanho(5));
  });
});

function montar(ids: readonly string[]): Progresso {
  return new Map(ids.map((id) => [id, 1_000]));
}
