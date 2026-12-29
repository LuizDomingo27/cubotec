import { describe, expect, it } from 'vitest';
import type { Jogadores } from '../../../src/domain/jogadores';
import type { Progresso } from '../../../src/domain/progresso';
import { ArmazenamentoIndisponivelError } from '../../../src/services/armazenamento';
import {
  ServicoDeJogadores,
  type RepositorioDeJogadores,
} from '../../../src/services/servicoDeJogadores';
import type { RepositorioDeProgresso } from '../../../src/services/servicoDeProgresso';
import { nivelDoTamanho } from '../../apoio/niveis';

const VITORIA = { tempo: 9_400, usouDica: false };

describe('serviço de jogadores', () => {
  it('começa com um jogador pronto, sem gravar nada', () => {
    const aparelho = new AparelhoDeMentira();
    expect(aparelho.abrir().ver()).toMatchObject({
      jogador: { apelido: 'Jogador 1' },
      guardando: true,
    });
    expect(aparelho.jogadores).toBeNull();
  });

  it('cada jogador tem o próprio progresso, e a próxima visita abre no último', () => {
    const aparelho = new AparelhoDeMentira();
    const servico = aparelho.abrir();
    servico.concluir(nivelDoTamanho(2), VITORIA);
    expect(servico.adicionar('  Bia ')).toBeNull();
    expect(servico.ver()).toMatchObject({ jogador: { apelido: 'Bia' } });
    expect(servico.ver().progresso.size).toBe(0);

    const depois = aparelho.abrir();
    expect(depois.ver().jogador.apelido).toBe('Bia');
    depois.escolher('1');
    expect(depois.ver().progresso.get('2x2')).toBe(9_400);
  });

  it('recusa apelido vazio, repetido e jogador demais', () => {
    const servico = new AparelhoDeMentira().abrir();
    expect(servico.adicionar('   ')).toBe('vazio');
    expect(servico.adicionar('jogador 1')).toBe('repetido');
    for (let i = 2; i <= 10; i++) expect(servico.adicionar(`Jogador ${i}`)).toBeNull();
    expect(servico.adicionar('Jogador 11')).toBe('cheio');
    expect(servico.ver().jogadores).toHaveLength(10);
  });

  it('muda o apelido e recusa um que já é de outro', () => {
    const servico = new AparelhoDeMentira().abrir();
    servico.adicionar('Bia');
    expect(servico.renomear('1', 'Ana')).toBeNull();
    expect(servico.renomear('1', 'bia')).toBe('repetido');
    expect(servico.ver().jogadores.map(({ apelido }) => apelido)).toEqual(['Ana', 'Bia']);
  });

  it('remover apaga também os tempos de quem saiu', () => {
    const aparelho = new AparelhoDeMentira();
    const servico = aparelho.abrir();
    servico.concluir(nivelDoTamanho(2), VITORIA);
    servico.adicionar('Bia');
    servico.remover('1');
    expect(servico.ver().jogadores).toHaveLength(1);
    expect(aparelho.progressos.has('1')).toBe(false);
  });

  it('não remove o último, mesmo se foi outra aba que removeu os demais', () => {
    const aparelho = new AparelhoDeMentira();
    const abaA = aparelho.abrir();
    abaA.adicionar('Bia');
    const abaB = aparelho.abrir();
    abaA.remover('1');
    const { id } = abaB.ver().jogador;
    abaB.remover(id);
    expect(abaB.ver().jogadores.map(({ apelido }) => apelido)).toEqual(['Bia']);
  });

  it('ao atualizar, mostra o que outra aba guardou, de todos os jogadores', () => {
    const aparelho = new AparelhoDeMentira();
    const servico = aparelho.abrir();
    servico.adicionar('Bia');
    expect(servico.progressoDeTodos().map(({ progresso }) => progresso.size)).toEqual([0, 0]);
    const outraAba = aparelho.abrir();
    outraAba.concluir(nivelDoTamanho(3), VITORIA);
    outraAba.escolher('1');
    outraAba.concluir(nivelDoTamanho(2), VITORIA);

    let avisos = 0;
    servico.assinar(() => avisos++);
    servico.atualizar();
    expect(avisos).toBe(1);
    expect(servico.ver().jogador.apelido).toBe('Bia');
    expect([...servico.ver().progresso.keys()]).toEqual(['3x3']);
    const tempos = servico.progressoDeTodos();
    expect(tempos.map(({ jogador, progresso }) => [jogador.apelido, progresso.size])).toEqual([
      ['Jogador 1', 1],
      ['Bia', 1],
    ]);
  });

  it('quem outra aba removeu para de jogar nesta', () => {
    const aparelho = new AparelhoDeMentira();
    aparelho.abrir().adicionar('Bia');
    const [abaA, abaB] = [aparelho.abrir(), aparelho.abrir()];
    abaA.remover(abaA.ver().jogador.id);
    abaB.atualizar();
    expect(abaB.ver().jogador.apelido).toBe('Jogador 1');
  });

  it('não apaga o jogador que outra aba criou, nem troca quem joga nesta', () => {
    const aparelho = new AparelhoDeMentira();
    const [abaA, abaB] = [aparelho.abrir(), aparelho.abrir()];
    abaA.adicionar('Ana');
    abaB.renomear('1', 'Bia');
    expect(abaB.ver().jogadores.map(({ apelido }) => apelido)).toEqual(['Bia', 'Ana']);
    expect(abaB.ver().jogador.apelido).toBe('Bia');
  });

  it('segue só na memória quando o aparelho não guarda, e avisa', () => {
    const aparelho = new AparelhoDeMentira();
    aparelho.bloqueado = true;
    const servico = aparelho.abrir();
    servico.concluir(nivelDoTamanho(2), VITORIA);
    servico.adicionar('Bia');
    servico.adicionar('Caio');
    servico.escolher('1');
    expect(servico.ver().guardando).toBe(false);
    expect(servico.ver().jogadores).toHaveLength(3);
    expect(servico.ver().progresso.get('2x2')).toBe(9_400);
    expect(aparelho.falhas[0]).toBeInstanceOf(ArmazenamentoIndisponivelError);
  });

  it('avisa quem acompanha a cada mudança, até sair', () => {
    const servico = new AparelhoDeMentira().abrir();
    let avisos = 0;
    const sair = servico.assinar(() => avisos++);
    const antes = servico.ver();
    servico.concluir(nivelDoTamanho(2), VITORIA);
    expect(avisos).toBe(1);
    expect(servico.ver()).not.toBe(antes);
    sair();
    servico.adicionar('Bia');
    expect(avisos).toBe(1);
  });
});

/** O que fica guardado entre uma visita e outra, ou entre duas abas. */
class AparelhoDeMentira {
  bloqueado = false;
  jogadores: Jogadores | null = null;
  readonly progressos = new Map<string, Progresso>();
  readonly falhas: unknown[] = [];
  private criados = 0;

  abrir(): ServicoDeJogadores {
    return new ServicoDeJogadores({
      jogadores: this.repositorioDeJogadores(),
      progressoDe: (jogador) => this.repositorioDeProgresso(jogador),
      novoId: () => `novo-${++this.criados}`,
      aoFalhar: (erro) => this.falhas.push(erro),
    });
  }

  private repositorioDeJogadores(): RepositorioDeJogadores {
    return {
      carregar: () => this.usar(() => this.jogadores),
      salvar: (jogadores) => this.usar(() => void (this.jogadores = jogadores)),
    };
  }

  private repositorioDeProgresso(jogador: string): RepositorioDeProgresso {
    return {
      carregar: () => this.usar(() => this.progressos.get(jogador) ?? new Map()),
      salvar: (progresso) => this.usar(() => void this.progressos.set(jogador, progresso)),
      apagar: () => this.usar(() => void this.progressos.delete(jogador)),
    };
  }

  private usar<Valor>(acao: () => Valor): Valor {
    if (this.bloqueado) throw new ArmazenamentoIndisponivelError('bloqueado');
    return acao();
  }
}
