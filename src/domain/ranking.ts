/** O que o jogo e o servidor do ranking dizem um ao outro. */

export interface TempoNoRanking {
  readonly apelido: string;
  /** Em milissegundos. */
  readonly tempo: number;
}

/** O lugar conta a partir do 1. */
export interface LugarNoRanking extends TempoNoRanking {
  readonly lugar: number;
}

export interface RankingDoNivel {
  /** O identificador do nível. */
  readonly nivel: string;
  /** Do menor tempo ao maior. */
  readonly melhores: readonly TempoNoRanking[];
  /** Nulo para quem não participa ou ainda não tem tempo neste nível. */
  readonly meu: LugarNoRanking | null;
}

/** Prova ao servidor quem é o jogador. A chave é secreta e só existe no aparelho dele. */
export interface Credencial {
  readonly id: string;
  readonly chave: string;
}

/** Um cubo sorteado pelo servidor, com os giros na notação de notacao.ts. */
export interface PartidaDoRanking {
  readonly partida: string;
  readonly embaralhamento: string;
}

export interface VitoriaDoRanking {
  readonly partida: string;
  readonly giros: string;
  /** Em milissegundos. */
  readonly tempo: number;
}

export interface ResultadoNoRanking {
  readonly lugar: number;
  /** O melhor tempo do jogador neste nível, que pode ser de outra partida. */
  readonly recorde: number;
}

/** Por que o servidor não fez o que foi pedido. */
export const RECUSAS = [
  /** O apelido não pode aparecer para todo mundo. */
  'apelido',
  /** Quem pede não está no ranking. */
  'inscricao',
  /** A partida não existe, já venceu ou é de outro jogador. */
  'partida',
  /** A partida não aconteceu como o aparelho disse. */
  'fraude',
  'pedido',
  'rota',
  'limite',
  'falha',
] as const;

export type Recusa = (typeof RECUSAS)[number];
