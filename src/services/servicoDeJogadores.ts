import {
  adicionarJogador,
  escolherJogador,
  jogadorAtual,
  JOGADORES_INICIAIS,
  limparApelido,
  MAXIMO_DE_JOGADORES,
  problemaNoApelido,
  removerJogador,
  renomearJogador,
  type Jogador,
  type Jogadores,
  type ProblemaNoApelido,
} from '../domain/jogadores';
import type { Nivel } from '../domain/niveis';
import type { Progresso, Resultado, Vitoria } from '../domain/progresso';
import type { ProgressoDoJogador } from '../domain/tabela';
import { tentarNoAparelho, type ArmazenamentoIndisponivelError } from './armazenamento';
import { Ouvintes } from './ouvintes';
import { ServicoDeProgresso, type RepositorioDeProgresso } from './servicoDeProgresso';

/** Os dois métodos lançam ArmazenamentoIndisponivelError quando o aparelho não colabora. */
export interface RepositorioDeJogadores {
  /** Nulo na primeira visita. */
  carregar(): Jogadores | null;
  salvar(jogadores: Jogadores): void;
}

/** O que as telas mostram: quem joga, os outros jogadores do aparelho e o progresso dele. */
export interface EstadoDosJogadores {
  readonly jogador: Jogador;
  readonly jogadores: readonly Jogador[];
  readonly progresso: Progresso;
  /** Falso quando algo vai se perder ao fechar a página. */
  readonly guardando: boolean;
}

export type RecusaDeJogador = ProblemaNoApelido | 'cheio';

interface Dependencias {
  readonly jogadores: RepositorioDeJogadores;
  readonly progressoDe: (jogador: string) => RepositorioDeProgresso;
  /** Um identificador que nunca se repete no aparelho. */
  readonly novoId: () => string;
  readonly aoFalhar: (erro: ArmazenamentoIndisponivelError) => void;
}

/** Cuida dos jogadores do aparelho e do progresso de cada um. As telas acompanham por `assinar`. */
export class ServicoDeJogadores {
  private jogadores = JOGADORES_INICIAIS;
  private salvou = true;
  private readonly progressos = new Map<string, ServicoDeProgresso>();
  private readonly ouvintes = new Ouvintes();
  readonly assinar = this.ouvintes.assinar;
  private estado: EstadoDosJogadores;

  constructor(private readonly dependencias: Dependencias) {
    this.salvou = this.tentar(() => {
      this.jogadores = dependencias.jogadores.carregar() ?? JOGADORES_INICIAIS;
    });
    this.estado = this.montarEstado();
  }

  readonly ver = (): EstadoDosJogadores => this.estado;

  concluir(nivel: Nivel, resultado: Resultado): Vitoria {
    const vitoria = this.progressoDe(jogadorAtual(this.jogadores)).concluir(nivel, resultado);
    this.publicar();
    return vitoria;
  }

  /** O novo jogador passa a jogar. Devolve o motivo se o apelido não servir. */
  adicionar(digitado: string): RecusaDeJogador | null {
    this.recarregar();
    const apelido = limparApelido(digitado);
    if (this.jogadores.lista.length >= MAXIMO_DE_JOGADORES) return 'cheio';
    const problema = problemaNoApelido(this.jogadores, apelido);
    if (problema) return problema;
    this.trocar(adicionarJogador(this.jogadores, { id: this.dependencias.novoId(), apelido }));
    return null;
  }

  renomear(quem: string, digitado: string): RecusaDeJogador | null {
    this.recarregar();
    const apelido = limparApelido(digitado);
    const problema = problemaNoApelido(this.jogadores, apelido, quem);
    if (problema) return problema;
    this.trocar(renomearJogador(this.jogadores, quem, apelido));
    return null;
  }

  escolher(quem: string): void {
    this.recarregar();
    this.trocar(escolherJogador(this.jogadores, quem));
  }

  /** Apaga o jogador e os tempos dele. O único do aparelho não sai. */
  remover(quem: string): void {
    this.recarregar();
    // Outra aba pode ter removido os demais: a tela só precisa mostrar quem sobrou.
    if (this.jogadores.lista.length === 1) return this.publicar();
    const ficam = removerJogador(this.jogadores, quem);
    const saiu = this.jogadores.lista.find(({ id }) => id === quem);
    if (saiu) this.progressoDe(saiu).apagar();
    this.progressos.delete(quem);
    this.trocar(ficam);
  }

  /** Busca o que outra aba guardou. */
  atualizar(): void {
    this.recarregar();
    for (const progresso of this.progressos.values()) progresso.recarregar();
    this.publicar();
  }

  progressoDeTodos(): ProgressoDoJogador[] {
    return this.jogadores.lista.map((jogador) => ({
      jogador,
      progresso: this.progressoDe(jogador).atual(),
    }));
  }

  /** Outra aba pode ter mudado a lista. Quem joga nesta aba continua sendo o mesmo. */
  private recarregar(): void {
    // Se a última gravação falhou, a memória sabe mais do que o aparelho.
    if (!this.salvou) return;
    this.salvou = this.tentar(() => {
      const guardados = this.dependencias.jogadores.carregar();
      if (guardados) this.jogadores = escolherJogador(guardados, this.jogadores.atual);
    });
  }

  private trocar(jogadores: Jogadores): void {
    this.jogadores = jogadores;
    this.salvou = this.tentar(() => this.dependencias.jogadores.salvar(jogadores));
    this.publicar();
  }

  private progressoDe({ id }: Jogador): ServicoDeProgresso {
    const aberto = this.progressos.get(id);
    if (aberto) return aberto;
    const { progressoDe, aoFalhar } = this.dependencias;
    const novo = new ServicoDeProgresso(progressoDe(id), aoFalhar);
    this.progressos.set(id, novo);
    return novo;
  }

  private publicar(): void {
    this.estado = this.montarEstado();
    this.ouvintes.avisar();
  }

  private montarEstado(): EstadoDosJogadores {
    const jogador = jogadorAtual(this.jogadores);
    const progresso = this.progressoDe(jogador);
    return {
      jogador,
      jogadores: this.jogadores.lista,
      progresso: progresso.atual(),
      guardando: this.salvou && progresso.guardando,
    };
  }

  private tentar(acao: () => void): boolean {
    return tentarNoAparelho(acao, this.dependencias.aoFalhar);
  }
}
