import { describe, expect, it } from 'vitest';
import { PRIMEIRO_JOGADOR } from '../../../src/domain/jogadores';
import type { Armazenamento } from '../../../src/infrastructure/gavetaDoAparelho';
import { criarJogadoresNoAparelho } from '../../../src/infrastructure/jogadoresNoAparelho';
import { criarPreferenciasNoAparelho } from '../../../src/infrastructure/preferenciasNoAparelho';
import { criarProgressoNoAparelho } from '../../../src/infrastructure/progressoNoAparelho';
import { ArmazenamentoIndisponivelError } from '../../../src/services/armazenamento';

const ESTRAGADOS = ['{quebrado', '[]', 'null', '"texto"'];

describe('progresso no aparelho', () => {
  it('guarda o de cada jogador separado, e apaga só o de quem saiu', () => {
    const armazenamento = gaveta();
    const [ana, bia] = ['a', 'b'].map((id) => criarProgressoNoAparelho(() => armazenamento, id));
    const progresso = new Map([
      ['2x2-1', 9_400],
      ['5x5-8', null],
    ]);
    ana?.salvar(progresso);
    bia?.salvar(new Map([['2x2-1', 8_000]]));
    expect(ana?.carregar()).toEqual(progresso);
    ana?.apagar();
    expect(ana?.carregar().size).toBe(0);
    expect(bia?.carregar().get('2x2-1')).toBe(8_000);
  });

  it('o primeiro jogador herda os tempos da versão que só tinha um', () => {
    const armazenamento = gaveta({ 'cubotec:progresso:1': '{"2x2-1":9400}' });
    const primeiro = criarProgressoNoAparelho(() => armazenamento, PRIMEIRO_JOGADOR.id);
    expect(primeiro.carregar().get('2x2-1')).toBe(9_400);
  });

  it('descarta níveis que não existem e tempos impossíveis', () => {
    const guardado = JSON.stringify({
      '2x2-1': 9_400,
      '2x2-2': -5,
      '2x2-3': '10',
      '2x2-4': 0,
      '9x9-1': 100,
    });
    const repositorio = criarProgressoNoAparelho(
      () => gaveta({ 'cubotec:progresso:1:a': guardado }),
      'a',
    );
    expect([...repositorio.carregar()]).toEqual([['2x2-1', 9_400]]);
  });

  it.each(ESTRAGADOS)('avisa quando o conteúdo é %s', (guardado) => {
    const armazenamento = gaveta({ 'cubotec:progresso:1:a': guardado });
    const repositorio = criarProgressoNoAparelho(() => armazenamento, 'a');
    expect(() => repositorio.carregar()).toThrow(ArmazenamentoIndisponivelError);
  });

  it('avisa, com a causa, quando o navegador bloqueia o armazenamento', () => {
    const bloqueio = new Error('bloqueado');
    const repositorio = criarProgressoNoAparelho(() => {
      throw bloqueio;
    }, 'a');
    expect(() => repositorio.carregar()).toThrow(
      expect.objectContaining({ name: 'ArmazenamentoIndisponivelError', cause: bloqueio }),
    );
    expect(() => repositorio.salvar(new Map())).toThrow(ArmazenamentoIndisponivelError);
  });
});

describe('jogadores no aparelho', () => {
  const CHAVE = 'cubotec:jogadores:1';

  it('devolve os que foram salvos, e nada na primeira visita', () => {
    const armazenamento = gaveta();
    const repositorio = criarJogadoresNoAparelho(() => armazenamento);
    expect(repositorio.carregar()).toBeNull();
    const jogadores = {
      atual: 'b',
      lista: [
        { id: 'a', apelido: 'Ana' },
        { id: 'b', apelido: 'Bia' },
      ],
    };
    repositorio.salvar(jogadores);
    expect(repositorio.carregar()).toEqual(jogadores);
  });

  it('descarta jogador repetido, sem apelido ou com identificador estranho', () => {
    const guardado = JSON.stringify({
      atual: 'sumiu',
      lista: [
        { id: 'a', apelido: ' Ana ' },
        { id: 'a', apelido: 'Outra Ana' },
        { id: 'b', apelido: '  ' },
        { id: '../x', apelido: 'Bia' },
        { id: 7, apelido: 'Caio' },
        null,
      ],
    });
    const repositorio = criarJogadoresNoAparelho(() => gaveta({ [CHAVE]: guardado }));
    expect(repositorio.carregar()).toEqual({ atual: 'a', lista: [{ id: 'a', apelido: 'Ana' }] });
  });

  it.each([...ESTRAGADOS, '{}', '{"atual":"a","lista":[]}'])(
    'avisa quando o conteúdo é %s',
    (guardado) => {
      const repositorio = criarJogadoresNoAparelho(() => gaveta({ [CHAVE]: guardado }));
      expect(() => repositorio.carregar()).toThrow(ArmazenamentoIndisponivelError);
    },
  );
});

describe('preferências no aparelho', () => {
  it('devolve as que foram salvas, e o que faltar fica como no começo', () => {
    const armazenamento = gaveta();
    const repositorio = criarPreferenciasNoAparelho(() => armazenamento);
    expect(repositorio.carregar()).toEqual({ mudo: false, dispensouInstalacao: false });
    repositorio.salvar({ mudo: true, dispensouInstalacao: false });
    expect(repositorio.carregar()).toEqual({ mudo: true, dispensouInstalacao: false });
    armazenamento.setItem('cubotec:preferencias:1', '{"mudo":"sim"}');
    expect(repositorio.carregar()).toEqual({ mudo: false, dispensouInstalacao: false });
  });
});

function gaveta(inicial: Record<string, string> = {}): Armazenamento {
  const itens = new Map(Object.entries(inicial));
  return {
    getItem: (chave) => itens.get(chave) ?? null,
    setItem: (chave, valor) => void itens.set(chave, valor),
    removeItem: (chave) => void itens.delete(chave),
  };
}
