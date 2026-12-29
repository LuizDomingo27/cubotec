import { describe, expect, it } from 'vitest';
import {
  criarProgressoNoAparelho,
  type Armazenamento,
} from '../../../src/infrastructure/progressoNoAparelho';
import { ProgressoIndisponivelError } from '../../../src/services/servicoDeProgresso';

const CHAVE = 'cubotec:progresso:1';

describe('progresso no aparelho', () => {
  it('devolve o que foi salvo', () => {
    const guardado = gaveta();
    const progresso = new Map([
      ['2x2-1', 9_400],
      ['2x2-2', null],
    ]);
    criarProgressoNoAparelho(() => guardado).salvar(progresso);
    expect(criarProgressoNoAparelho(() => guardado).carregar()).toEqual(progresso);
  });

  it('começa vazio na primeira visita', () => {
    expect(criarProgressoNoAparelho(() => gaveta()).carregar().size).toBe(0);
  });

  it('descarta níveis que não existem e tempos impossíveis', () => {
    const guardado = JSON.stringify({
      '2x2-1': 9_400,
      '2x2-2': -5,
      '2x2-3': '10',
      '2x2-4': 0,
      '9x9-1': 100,
    });
    const repositorio = criarProgressoNoAparelho(() => gaveta(guardado));
    expect([...repositorio.carregar()]).toEqual([['2x2-1', 9_400]]);
  });

  it.each(['{quebrado', '[]', 'null', '"texto"'])('avisa quando o conteúdo é %s', (guardado) => {
    const repositorio = criarProgressoNoAparelho(() => gaveta(guardado));
    expect(() => repositorio.carregar()).toThrow(ProgressoIndisponivelError);
  });

  it('avisa, com a causa, quando o navegador bloqueia o armazenamento', () => {
    const bloqueio = new Error('bloqueado');
    const repositorio = criarProgressoNoAparelho(() => {
      throw bloqueio;
    });
    expect(() => repositorio.carregar()).toThrow(
      expect.objectContaining({ name: 'ProgressoIndisponivelError', cause: bloqueio }),
    );
    expect(() => repositorio.salvar(new Map())).toThrow(ProgressoIndisponivelError);
  });
});

function gaveta(inicial?: string): Armazenamento {
  const itens = new Map(inicial === undefined ? [] : [[CHAVE, inicial]]);
  return {
    getItem: (chave) => itens.get(chave) ?? null,
    setItem: (chave, valor) => void itens.set(chave, valor),
  };
}
