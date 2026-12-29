import { describe, expect, it } from 'vitest';
import { TEMAS } from '../../../src/domain/temas';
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
      ['2x2', 9_400],
      ['5x5', null],
    ]);
    ana?.salvar(progresso);
    bia?.salvar(new Map([['2x2', 8_000]]));
    expect(ana?.carregar()).toEqual(progresso);
    ana?.apagar();
    expect(ana?.carregar().size).toBe(0);
    expect(bia?.carregar().get('2x2')).toBe(8_000);
  });

  it('não aproveita os tempos dos níveis antigos, de cubos com poucos giros', () => {
    const armazenamento = gaveta({
      'cubotec:progresso:1': '{"2x2-1":9400,"2x2-7":60000}',
      'cubotec:progresso:1:a': '{"2x2-1":9400}',
    });
    for (const jogador of ['1', 'a']) {
      expect(criarProgressoNoAparelho(() => armazenamento, jogador).carregar().size).toBe(0);
    }
  });

  it('quem sai do jogo leva junto os tempos dos níveis antigos', () => {
    const armazenamento = gaveta({
      'cubotec:progresso:1': '{"2x2-1":9400}',
      'cubotec:progresso:1:a': '{"2x2-1":9400}',
    });
    criarProgressoNoAparelho(() => armazenamento, 'a').apagar();
    expect(armazenamento.getItem('cubotec:progresso:1:a')).toBeNull();
    expect(armazenamento.getItem('cubotec:progresso:1')).not.toBeNull();
    criarProgressoNoAparelho(() => armazenamento, '1').apagar();
    expect(armazenamento.getItem('cubotec:progresso:1')).toBeNull();
  });

  it('descarta níveis que não existem e tempos impossíveis', () => {
    const guardado = JSON.stringify({
      '2x2': 9_400,
      '3x3': -5,
      '4x4': '10',
      '5x5': 0,
      '9x9': 100,
    });
    const repositorio = criarProgressoNoAparelho(
      () => gaveta({ 'cubotec:progresso:2:a': guardado }),
      'a',
    );
    expect([...repositorio.carregar()]).toEqual([['2x2', 9_400]]);
  });

  it.each(ESTRAGADOS)('avisa quando o conteúdo é %s', (guardado) => {
    const armazenamento = gaveta({ 'cubotec:progresso:2:a': guardado });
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
    const iniciais = { mudo: false, dispensouInstalacao: false, tema: TEMAS[0] };
    expect(repositorio.carregar()).toEqual(iniciais);
    const escolhidas = { mudo: true, dispensouInstalacao: false, tema: TEMAS[3] };
    repositorio.salvar(escolhidas);
    expect(repositorio.carregar()).toEqual(escolhidas);
    armazenamento.setItem('cubotec:preferencias:1', '{"mudo":"sim","tema":"outro"}');
    expect(repositorio.carregar()).toEqual(iniciais);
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
