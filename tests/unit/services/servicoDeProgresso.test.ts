import { describe, expect, it } from 'vitest';
import type { Progresso } from '../../../src/domain/progresso';
import { ArmazenamentoIndisponivelError } from '../../../src/services/armazenamento';
import {
  ServicoDeProgresso,
  type RepositorioDeProgresso,
} from '../../../src/services/servicoDeProgresso';
import { nivelDoTamanho } from '../../apoio/niveis';

describe('serviço de progresso', () => {
  it('guarda a vitória para a próxima visita', () => {
    const repositorio = emMemoria();
    novoServico(repositorio).concluir(nivelDoTamanho(2), { tempo: 9_400, usouDica: false });
    expect(novoServico(repositorio).atual().get('2x2')).toBe(9_400);
  });

  it('não apaga o recorde salvo por outra aba aberta', () => {
    const repositorio = emMemoria();
    const [abaA, abaB] = [novoServico(repositorio), novoServico(repositorio)];
    abaA.concluir(nivelDoTamanho(2), { tempo: 9_000, usouDica: false });
    abaB.concluir(nivelDoTamanho(3), { tempo: 5_000, usouDica: false });
    expect([...novoServico(repositorio).atual().keys()]).toEqual(['2x2', '3x3']);
  });

  it('segue o jogo só na memória quando o aparelho não guarda, e avisa', () => {
    const falhas: unknown[] = [];
    const servico = new ServicoDeProgresso(bloqueado(), (erro) => falhas.push(erro));
    const { novoRecorde } = servico.concluir(nivelDoTamanho(2), { tempo: 9_400, usouDica: false });
    expect(novoRecorde).toBe(true);
    expect(servico.atual().get('2x2')).toBe(9_400);
    expect(servico.guardando).toBe(false);
    expect(falhas[0]).toBeInstanceOf(ArmazenamentoIndisponivelError);
  });

  it('não esquece as vitórias quando o aparelho lê mas não grava', () => {
    const cheio: RepositorioDeProgresso = { ...bloqueado(), carregar: () => new Map() };
    const servico = new ServicoDeProgresso(cheio, () => undefined);
    servico.concluir(nivelDoTamanho(2), { tempo: 9_400, usouDica: false });
    servico.concluir(nivelDoTamanho(3), { tempo: 5_000, usouDica: false });
    expect([...servico.atual().keys()]).toEqual(['2x2', '3x3']);
  });

  it('ler de novo não esconde que uma vitória ficou sem gravar', () => {
    const cheio: RepositorioDeProgresso = { ...bloqueado(), carregar: () => new Map() };
    const servico = new ServicoDeProgresso(cheio, () => undefined);
    servico.concluir(nivelDoTamanho(2), { tempo: 9_400, usouDica: false });
    servico.recarregar();
    expect(servico.guardando).toBe(false);
  });

  it('recomeça a guardar por cima de um conteúdo estragado', () => {
    const repositorio = emMemoria();
    const estragado: RepositorioDeProgresso = { ...repositorio, carregar: falhar };
    const servico = new ServicoDeProgresso(estragado, () => undefined);
    servico.concluir(nivelDoTamanho(2), { tempo: 9_400, usouDica: false });
    expect(servico.guardando).toBe(true);
    expect(repositorio.carregar().get('2x2')).toBe(9_400);
  });

  it('deixa passar o erro que não é do armazenamento', () => {
    const comDefeito: RepositorioDeProgresso = {
      ...emMemoria(),
      carregar: () => {
        throw new TypeError('defeito nosso');
      },
    };
    expect(() => novoServico(comDefeito)).toThrow(TypeError);
  });
});

function novoServico(repositorio: RepositorioDeProgresso): ServicoDeProgresso {
  return new ServicoDeProgresso(repositorio, (erro) => {
    throw erro;
  });
}

function emMemoria(): RepositorioDeProgresso {
  let guardado: Progresso = new Map();
  return {
    carregar: () => guardado,
    salvar: (progresso) => {
      guardado = progresso;
    },
    apagar: () => {
      guardado = new Map();
    },
  };
}

function bloqueado(): RepositorioDeProgresso {
  return { carregar: falhar, salvar: falhar, apagar: falhar };
}

function falhar(): never {
  throw new ArmazenamentoIndisponivelError('bloqueado');
}
