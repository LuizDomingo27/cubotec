import { criarCubo, estaMontado, girar, type Giro } from '../../src/domain/cubo';
import { encurtar } from '../../src/domain/dica';

export interface VitoriaParaConferir {
  readonly tamanho: number;
  readonly embaralhamento: readonly Giro[];
  /** Os giros do jogador, sem os desfeitos. */
  readonly giros: readonly Giro[];
  /** O tempo que o aparelho contou, em milissegundos. */
  readonly tempo: number;
  /** Quanto passou no servidor desde o sorteio do cubo, em milissegundos. */
  readonly decorrido: number;
}

export type Fraude = 'giros' | 'tempo' | 'copiado' | 'desmontado';

/** Muito acima de uma partida longa no 5×5, e ainda barato de refazer. */
export const MAXIMO_DE_GIROS = 5_000;
/** Vinte giros por segundo: ninguém chega perto disso arrastando camadas ou no teclado. */
const MENOR_INTERVALO_ENTRE_GIROS_MS = 50;
/** O relógio do aparelho pode andar um pouco mais rápido que o do servidor. */
const FOLGA_DO_RELOGIO_MS = 1_000;

/**
 * Refaz a partida e devolve o que ela tem de errado, ou nulo se ela vale. Não descobre
 * quem usa um programa para achar a solução nem quem desconta pausas que não fez.
 */
export function conferirPartida(vitoria: VitoriaParaConferir): Fraude | null {
  const { tamanho, embaralhamento, giros, tempo, decorrido } = vitoria;
  if (giros.length > MAXIMO_DE_GIROS) return 'giros';
  const menorTempo = (giros.length - 1) * MENOR_INTERVALO_ENTRE_GIROS_MS;
  if (tempo < menorTempo || tempo > decorrido + FOLGA_DO_RELOGIO_MS) return 'tempo';
  // Quem recebe o embaralhamento também recebe a solução: é só voltar por ele.
  const todos = [...embaralhamento, ...giros];
  if (encurtar(todos).length === 0) return 'copiado';
  return estaMontado(todos.reduce(girar, criarCubo(tamanho))) ? null : 'desmontado';
}
