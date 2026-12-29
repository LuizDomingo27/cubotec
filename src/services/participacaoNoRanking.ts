import type { Giro } from '../domain/cubo';
import type { Jogador } from '../domain/jogadores';
import type { Nivel } from '../domain/niveis';
import { lerGiros } from '../domain/notacao';
import type {
  Credencial,
  VitoriaDoRanking,
  PartidaDoRanking,
  RankingDoNivel,
  Recusa,
  ResultadoNoRanking,
} from '../domain/ranking';
import type { ArmazenamentoIndisponivelError } from './armazenamento';
import { Ouvintes } from './ouvintes';
import { ValorNoAparelho } from './valorNoAparelho';

/** Sem internet, com o servidor fora do ar ou com uma resposta que não se entende. */
export class SemContatoError extends Error {
  constructor(motivo: string, options?: ErrorOptions) {
    super(`Sem contato com o ranking: ${motivo}`, options);
    this.name = 'SemContatoError';
  }
}

/** O servidor entendeu o pedido e disse não. */
export class RecusadoError extends Error {
  constructor(readonly motivo: Recusa) {
    super(`O ranking recusou o pedido: ${motivo}`);
    this.name = 'RecusadoError';
  }
}

/** Todos os métodos lançam SemContatoError ou RecusadoError. */
export interface ServidorDoRanking {
  entrar(apelido: string): Promise<Credencial>;
  renomear(credencial: Credencial, apelido: string): Promise<void>;
  sair(credencial: Credencial): Promise<void>;
  abrirPartida(credencial: Credencial, nivel: string): Promise<PartidaDoRanking>;
  enviar(credencial: Credencial, vitoria: VitoriaDoRanking): Promise<ResultadoNoRanking>;
  /** Sem credencial, vem sem o lugar do jogador. */
  buscarRanking(credencial: Credencial | null): Promise<RankingDoNivel[]>;
}

/** O que o aparelho guarda de um jogador que participa. */
export interface Inscricao extends Credencial {
  /** O último apelido que o servidor aceitou ou recusou. */
  readonly apelidoVisto: string;
  /** Pediu para sair, e o servidor ainda não soube. */
  readonly saindo: boolean;
}

/** As inscrições, pelo identificador do jogador no aparelho. */
export type Inscricoes = ReadonlyMap<string, Inscricao>;

/** Os dois métodos lançam ArmazenamentoIndisponivelError quando o aparelho não colabora. */
export interface RepositorioDeInscricoes {
  carregar(): Inscricoes;
  salvar(inscricoes: Inscricoes): void;
}

export type Entrada = 'entrou' | 'apelido' | 'semContato' | 'semGuardar';

/** Pendente, quando o servidor ainda não soube da saída. */
export type Saida = 'saiu' | 'pendente';

export type Envio =
  | ({ readonly estado: 'aceito' } & ResultadoNoRanking)
  | { readonly estado: 'recusado' }
  | { readonly estado: 'semContato' };

/** Um cubo sorteado pelo servidor: só ele vale para o ranking. */
export interface PartidaOficial {
  readonly partida: string;
  readonly embaralhamento: readonly Giro[];
}

/** Por onde uma partida aberta fala com o ranking. */
export interface ContatoComORanking {
  readonly pedirOficial: () => Promise<PartidaOficial | null>;
  readonly enviar: (vitoria: VitoriaDoRanking) => Promise<Envio>;
}

interface Dependencias {
  readonly servidor: ServidorDoRanking;
  readonly inscricoes: RepositorioDeInscricoes;
  readonly aoFalhar: (erro: ArmazenamentoIndisponivelError) => void;
}

/** Cuida de quem, neste aparelho, participa do ranking. As telas acompanham por `assinar`. */
export class ParticipacaoNoRanking {
  private readonly inscricoes: ValorNoAparelho<Inscricoes>;
  private participantes: ReadonlySet<string>;
  private fila: Promise<unknown> = Promise.resolve();
  private readonly ouvintes = new Ouvintes();
  readonly assinar = this.ouvintes.assinar;

  constructor(private readonly dependencias: Dependencias) {
    const { inscricoes, aoFalhar } = dependencias;
    this.inscricoes = new ValorNoAparelho<Inscricoes>(new Map(), inscricoes, aoFalhar);
    this.participantes = quemParticipa(this.inscricoes.atual);
  }

  /** Os identificadores dos jogadores que participam. */
  readonly ver = (): ReadonlySet<string> => this.participantes;

  /** Mostra o que outra aba mudou. */
  atualizar(): void {
    this.inscricoes.recarregar();
    this.publicar();
  }

  entrar(jogador: Jogador): Promise<Entrada> {
    return this.emFila(() => this.inscrever(jogador));
  }

  /** O jogador deixa de participar na hora. O servidor apaga os dados dele agora ou depois. */
  async sair(jogador: string): Promise<Saida> {
    const marcar = () => this.mudar(jogador, { saindo: true });
    marcar();
    await this.emFila(() => {
      // Uma entrada que estava a caminho pode ter terminado só agora.
      marcar();
      return this.terminarSaida(jogador);
    });
    return this.inscricoes.atual.get(jogador)?.saindo ? 'pendente' : 'saiu';
  }

  /** Nulo se o jogador não participa: a partida dele não fala com o servidor. */
  paraAPartida(jogador: Jogador, nivel: Nivel): ContatoComORanking | null {
    if (!this.participantes.has(jogador.id)) return null;
    return {
      pedirOficial: () => this.abrirPartida(jogador, nivel),
      enviar: (vitoria) => this.enviar(jogador, vitoria),
    };
  }

  /** Nulo se o jogador não participa ou se não deu para falar com o servidor. */
  async abrirPartida({ id }: Jogador, nivel: Nivel): Promise<PartidaOficial | null> {
    const inscricao = this.ativa(id);
    if (!inscricao) return null;
    try {
      const { servidor } = this.dependencias;
      const { partida, embaralhamento } = await servidor.abrirPartida(inscricao, nivel.id);
      const giros = lerGiros(embaralhamento, nivel.tamanho);
      return giros && { partida, embaralhamento: giros };
    } catch (erro) {
      this.tratar(inscricao, erro);
      return null;
    }
  }

  async enviar({ id }: Jogador, vitoria: VitoriaDoRanking): Promise<Envio> {
    const inscricao = this.ativa(id);
    if (!inscricao) return { estado: 'recusado' };
    try {
      const { servidor } = this.dependencias;
      return { estado: 'aceito', ...(await servidor.enviar(inscricao, vitoria)) };
    } catch (erro) {
      this.tratar(inscricao, erro);
      return { estado: erro instanceof SemContatoError ? 'semContato' : 'recusado' };
    }
  }

  /** Lança SemContatoError. */
  async buscarRanking({ id }: Jogador): Promise<RankingDoNivel[]> {
    const { servidor } = this.dependencias;
    const inscricao = this.ativa(id);
    try {
      return await servidor.buscarRanking(inscricao);
    } catch (erro) {
      if (!inscricao || erro instanceof SemContatoError) throw erro;
      this.tratar(inscricao, erro);
      return servidor.buscarRanking(null);
    }
  }

  /**
   * Conta ao servidor o que mudou enquanto não havia contato: quem saiu e quem trocou de
   * apelido. Sem nada pendente, não faz nenhum pedido.
   */
  porEmDia(jogadores: readonly Jogador[]): Promise<void> {
    return this.emFila(async () => {
      for (const [id, { saindo, apelidoVisto }] of this.inscricoes.atual) {
        const apelido = jogadores.find((jogador) => jogador.id === id)?.apelido ?? apelidoVisto;
        if (saindo) await this.terminarSaida(id);
        else if (apelido !== apelidoVisto) await this.renomear(id, apelido);
      }
    });
  }

  /**
   * Entrar, sair e trocar de apelido, um de cada vez: ao mesmo tempo, um toque repetido
   * inscreveria duas vezes, e uma saída no meio da entrada deixaria o apelido no servidor.
   */
  private emFila<T>(acao: () => Promise<T>): Promise<T> {
    // Quem fez o pedido anterior já recebeu o erro dele.
    const vez = this.fila.then(acao, acao);
    this.fila = vez;
    return vez;
  }

  private async inscrever({ id, apelido }: Jogador): Promise<Entrada> {
    const { servidor } = this.dependencias;
    await this.terminarSaida(id);
    const conhecida = this.inscricoes.atual.get(id);
    if (conhecida) return conhecida.saindo ? 'semContato' : 'entrou';
    try {
      const credencial = await servidor.entrar(apelido);
      if (this.guardar(id, { ...credencial, apelidoVisto: apelido, saindo: false })) {
        return 'entrou';
      }
      // Sem a chave guardada, o jogador não conseguiria sair depois.
      this.esquecer(credencial);
      await servidor.sair(credencial);
      return 'semGuardar';
    } catch (erro) {
      if (erro instanceof SemContatoError) return 'semContato';
      if (erro instanceof RecusadoError && erro.motivo === 'apelido') return 'apelido';
      throw erro;
    }
  }

  private async renomear(jogador: string, apelido: string): Promise<void> {
    const inscricao = this.ativa(jogador);
    if (!inscricao) return;
    try {
      await this.dependencias.servidor.renomear(inscricao, apelido);
    } catch (erro) {
      this.tratar(inscricao, erro);
      if (erro instanceof SemContatoError) return;
    }
    this.mudar(jogador, { apelidoVisto: apelido });
  }

  private async terminarSaida(jogador: string): Promise<void> {
    const inscricao = this.inscricoes.atual.get(jogador);
    if (!inscricao?.saindo) return;
    try {
      await this.dependencias.servidor.sair(inscricao);
      this.esquecer(inscricao);
    } catch (erro) {
      this.tratar(inscricao, erro);
    }
  }

  /** Deixa passar só o que não é resposta do servidor. */
  private tratar(inscricao: Inscricao, erro: unknown): void {
    if (erro instanceof SemContatoError) return;
    if (!(erro instanceof RecusadoError)) throw erro;
    // O servidor não conhece mais este jogador: já saiu ou foi apagado.
    if (erro.motivo === 'inscricao') this.esquecer(inscricao);
  }

  private ativa(jogador: string): Inscricao | null {
    const inscricao = this.inscricoes.atual.get(jogador);
    return inscricao && !inscricao.saindo ? inscricao : null;
  }

  private mudar(jogador: string, mudanca: Partial<Inscricao>): void {
    const inscricao = this.inscricoes.atual.get(jogador);
    if (inscricao) this.guardar(jogador, { ...inscricao, ...mudanca });
  }

  /** Devolve se o aparelho deixou guardar. */
  private guardar(jogador: string, inscricao: Inscricao): boolean {
    return this.trocar((inscricoes) => inscricoes.set(jogador, inscricao));
  }

  /** Pela credencial, e não pelo jogador: ele pode já ter entrado de novo em outra aba. */
  private esquecer({ id }: Credencial): void {
    this.trocar((inscricoes) => {
      for (const [jogador, inscricao] of inscricoes) {
        if (inscricao.id === id) inscricoes.delete(jogador);
      }
    });
  }

  private trocar(aplicar: (inscricoes: Map<string, Inscricao>) => void): boolean {
    // Outra aba pode ter mudado as inscrições depois que esta abriu.
    this.inscricoes.recarregar();
    const novas = new Map(this.inscricoes.atual);
    aplicar(novas);
    const guardou = this.inscricoes.trocar(novas);
    this.publicar();
    return guardou;
  }

  private publicar(): void {
    this.participantes = quemParticipa(this.inscricoes.atual);
    this.ouvintes.avisar();
  }
}

function quemParticipa(inscricoes: Inscricoes): ReadonlySet<string> {
  return new Set([...inscricoes].flatMap(([jogador, { saindo }]) => (saindo ? [] : [jogador])));
}
