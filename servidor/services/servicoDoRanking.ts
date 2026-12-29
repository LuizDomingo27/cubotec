import { criarCubo, embaralhar } from '../../src/domain/cubo';
import { limparApelido } from '../../src/domain/jogadores';
import { buscarNivel, NIVEIS } from '../../src/domain/niveis';
import { escreverGiros, lerGiros } from '../../src/domain/notacao';
import type {
  Credencial,
  VitoriaDoRanking,
  LugarNoRanking,
  PartidaDoRanking,
  RankingDoNivel,
  ResultadoNoRanking,
  TempoNoRanking,
} from '../../src/domain/ranking';
import { apelidoInvisivel, apelidoOfensivo } from '../domain/apelidos';
import { conferirPartida } from '../domain/conferencia';
import { RecusaError } from '../domain/recusa';

export interface PartidaGuardada {
  readonly id: string;
  readonly jogador: string;
  readonly nivel: string;
  readonly embaralhamento: string;
  /** O instante do sorteio, em milissegundos. */
  readonly abertaEm: number;
  readonly concluida: boolean;
}

export interface NovoTempo {
  readonly partida: PartidaGuardada;
  readonly tempo: number;
  readonly feitoEm: number;
}

export interface RepositorioDoRanking {
  incluirJogador(jogador: NovoJogador): void;
  /** Nulo se o jogador não existe. */
  buscarResumoDaChave(jogador: string): string | null;
  renomearJogador(jogador: string, apelido: string): void;
  /** Apaga também as partidas e os tempos dele. */
  apagarJogador(jogador: string): void;
  abrirPartida(partida: PartidaGuardada): void;
  buscarPartida(id: string): PartidaGuardada | null;
  apagarPartida(id: string): void;
  apagarPartidasAbertasAntesDe(instante: number): void;
  /** Encerra a partida e guarda o tempo, se ele for o melhor do jogador no nível. */
  concluirPartida(novo: NovoTempo): void;
  melhores(nivel: string, quantos: number): TempoNoRanking[];
  lugarDe(jogador: string, nivel: string): LugarNoRanking | null;
}

export interface NovoJogador {
  readonly id: string;
  readonly resumoDaChave: string;
  readonly apelido: string;
  readonly entrouEm: number;
}

/** Cria identificadores e chaves que ninguém adivinha. */
export interface Cofre {
  novoSegredo(): string;
  /** O que se guarda no lugar da chave: com ele não se chega de volta a ela. */
  resumir(chave: string): Promise<string>;
}

interface Dependencias {
  readonly repositorio: RepositorioDoRanking;
  readonly cofre: Cofre;
  /** O relógio em milissegundos. */
  readonly agora: () => number;
  /** De 0 (incluso) a 1 (excluso), sem que o jogador possa prever. */
  readonly sortear: () => number;
}

const TEMPOS_POR_NIVEL = 10;
const DIA_MS = 24 * 60 * 60 * 1_000;
/** Dá para pausar um 5×5 e voltar em outro dia. */
const VALIDADE_DA_PARTIDA_MS = 7 * DIA_MS;

/** As regras do ranking. Todos os métodos lançam RecusaError quando o pedido não serve. */
export class ServicoDoRanking {
  constructor(private readonly dependencias: Dependencias) {}

  async entrar(digitado: string): Promise<Credencial> {
    const { repositorio, cofre, agora } = this.dependencias;
    const apelido = conferirApelido(digitado);
    const [id, chave] = [cofre.novoSegredo(), cofre.novoSegredo()];
    const resumoDaChave = await cofre.resumir(chave);
    repositorio.incluirJogador({ id, resumoDaChave, apelido, entrouEm: agora() });
    return { id, chave };
  }

  /** Devolve o identificador do jogador que tem esta chave. */
  async identificar(credencial: Credencial | null): Promise<string> {
    const { repositorio, cofre } = this.dependencias;
    const guardado = credencial && repositorio.buscarResumoDaChave(credencial.id);
    // Só os resumos são comparados: o tempo da comparação não conta nada sobre a chave.
    if (!guardado || guardado !== (await cofre.resumir(credencial.chave))) {
      throw new RecusaError('inscricao', 'A credencial não é de um jogador do ranking');
    }
    return credencial.id;
  }

  renomear(jogador: string, digitado: string): void {
    this.dependencias.repositorio.renomearJogador(jogador, conferirApelido(digitado));
  }

  sair(jogador: string): void {
    this.dependencias.repositorio.apagarJogador(jogador);
  }

  abrirPartida(jogador: string, idDoNivel: string): PartidaDoRanking {
    const { repositorio, cofre, agora, sortear } = this.dependencias;
    const nivel = buscarNivel(idDoNivel);
    if (!nivel) throw new RecusaError('pedido', 'O nível não existe');
    const { giros } = embaralhar(criarCubo(nivel.tamanho), nivel.giros, sortear);
    const partida = {
      id: cofre.novoSegredo(),
      jogador,
      nivel: nivel.id,
      embaralhamento: escreverGiros(giros),
      abertaEm: agora(),
      concluida: false,
    };
    repositorio.apagarPartidasAbertasAntesDe(partida.abertaEm - VALIDADE_DA_PARTIDA_MS);
    repositorio.abrirPartida(partida);
    return { partida: partida.id, embaralhamento: partida.embaralhamento };
  }

  /** Repetir o envio de uma partida já aceita devolve o lugar, sem contar de novo. */
  concluir(jogador: string, vitoria: VitoriaDoRanking): ResultadoNoRanking {
    const { repositorio, agora } = this.dependencias;
    const partida = repositorio.buscarPartida(vitoria.partida);
    if (partida?.jogador !== jogador) {
      throw new RecusaError('partida', 'A partida não existe ou é de outro jogador');
    }
    if (!partida.concluida) {
      const feitoEm = agora();
      this.conferir(partida, vitoria, feitoEm);
      repositorio.concluirPartida({ partida, tempo: vitoria.tempo, feitoEm });
    }
    const meu = repositorio.lugarDe(jogador, partida.nivel);
    if (!meu) throw new Error('O tempo aceito não está no ranking');
    return { lugar: meu.lugar, recorde: meu.tempo };
  }

  ranking(jogador: string | null): RankingDoNivel[] {
    const { repositorio } = this.dependencias;
    return NIVEIS.map(({ id }) => ({
      nivel: id,
      melhores: repositorio.melhores(id, TEMPOS_POR_NIVEL),
      meu: jogador === null ? null : repositorio.lugarDe(jogador, id),
    }));
  }

  /** A partida recusada é apagada: cada tentativa de enganar o servidor exige outro cubo. */
  private conferir(partida: PartidaGuardada, vitoria: VitoriaDoRanking, feitoEm: number): void {
    const tamanho = buscarNivel(partida.nivel)?.tamanho ?? 0;
    const embaralhamento = lerGiros(partida.embaralhamento, tamanho);
    if (!embaralhamento) throw new Error('O embaralhamento guardado está corrompido');
    const giros = lerGiros(vitoria.giros, tamanho);
    const decorrido = feitoEm - partida.abertaEm;
    const fraude = giros
      ? conferirPartida({ tamanho, embaralhamento, giros, tempo: vitoria.tempo, decorrido })
      : 'giros';
    if (!fraude) return;
    this.dependencias.repositorio.apagarPartida(partida.id);
    throw new RecusaError('fraude', `A partida não confere: ${fraude}`);
  }
}

function conferirApelido(digitado: string): string {
  const apelido = limparApelido(digitado);
  if (apelidoInvisivel(apelido) || apelidoOfensivo(apelido)) {
    throw new RecusaError('apelido', 'O apelido não pode aparecer no ranking');
  }
  return apelido;
}
