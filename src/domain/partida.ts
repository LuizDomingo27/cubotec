import {
  criarCubo,
  embaralhar,
  estaMontado,
  girar,
  giroContrario,
  type Cubo,
  type Embaralhamento,
  type Giro,
} from './cubo';
import { proximoGiroCerto } from './dica';
import type { Nivel } from './niveis';

export type FaseDaPartida = 'pronta' | 'jogando' | 'pausada' | 'montada';

/** Os instantes são em milissegundos, de um relógio que só anda para a frente. */
export interface Partida {
  readonly nivel: Nivel;
  readonly fase: FaseDaPartida;
  readonly cubo: Cubo;
  readonly embaralhamento: readonly Giro[];
  /** Giros do jogador, sem os desfeitos. */
  readonly giros: readonly Giro[];
  /** Verdadeiro desde o primeiro giro completo, mesmo que ele seja desfeito. */
  readonly jaGirou: boolean;
  readonly usouDica: boolean;
  readonly cronometro: Cronometro;
}

interface Cronometro {
  readonly acumulado: number;
  /** Nulo com a contagem parada. */
  readonly desde: number | null;
}

/** O que mudou na partida e o giro que o cubo na tela precisa mostrar. */
export interface PartidaComGiro {
  readonly partida: Partida;
  readonly giro: Giro;
}

export class PartidaParadaError extends Error {
  constructor(fase: FaseDaPartida) {
    super(`A partida está ${fase} e não aceita giros`);
    this.name = 'PartidaParadaError';
  }
}

const PARADO: Cronometro = { acumulado: 0, desde: null };
/** Até aqui, mover uma camada e soltá-la no lugar ainda é um toque sem querer. */
const ESBARRAO_MS = 1_000;

/** `sortear` devolve um número de 0 (incluso) a 1 (excluso), como Math.random. */
export function criarPartida(nivel: Nivel, sortear: () => number): Partida {
  return comecar(nivel, embaralhar(criarCubo(nivel.tamanho), nivel.giros, sortear));
}

/** Começa de um embaralhamento que já foi sorteado. */
export function criarPartidaCom(nivel: Nivel, giros: readonly Giro[]): Partida {
  return comecar(nivel, { cubo: giros.reduce(girar, criarCubo(nivel.tamanho)), giros });
}

function comecar(nivel: Nivel, { cubo, giros }: Embaralhamento): Partida {
  return {
    nivel,
    fase: 'pronta',
    cubo,
    embaralhamento: giros,
    giros: [],
    jaGirou: false,
    usouDica: false,
    cronometro: PARADO,
  };
}

/** O jogador começou a mover uma camada: é aqui que o tempo começa. */
export function comecarGiro(partida: Partida, agora: number): Partida {
  if (partida.fase !== 'pronta') return partida;
  return { ...partida, fase: 'jogando', cronometro: { acumulado: 0, desde: agora } };
}

/**
 * A camada voltou para onde estava. O tempo só volta a zero depois de um esbarrão:
 * segurar a camada girada serve para estudar o cubo, e estudar conta.
 */
export function soltarSemGirar(partida: Partida, agora: number): Partida {
  const esbarrou = !partida.jaGirou && tempoDaPartida(partida, agora) < ESBARRAO_MS;
  if (partida.fase !== 'jogando' || !esbarrou) return partida;
  return { ...partida, fase: 'pronta', cronometro: PARADO };
}

/** Lança PartidaParadaError se a partida estiver pausada ou montada. */
export function registrarGiro(partida: Partida, giro: Giro, agora: number): Partida {
  const emJogo = comecarGiro(partida, agora);
  if (emJogo.fase !== 'jogando') throw new PartidaParadaError(emJogo.fase);
  const cubo = girar(emJogo.cubo, giro);
  const girada = { ...emJogo, cubo, giros: [...emJogo.giros, giro], jaGirou: true };
  return estaMontado(cubo) ? parar(girada, 'montada', agora) : girada;
}

/** Nulo quando não há giro do jogador para voltar. */
export function desfazer(partida: Partida): PartidaComGiro | null {
  const ultimo = partida.giros.at(-1);
  if (partida.fase !== 'jogando' || !ultimo) return null;
  const giro = giroContrario(ultimo);
  return {
    giro,
    partida: { ...partida, cubo: girar(partida.cubo, giro), giros: partida.giros.slice(0, -1) },
  };
}

/** Nulo quando não há dica a dar. A partida que recebe dica deixa de valer recorde. */
export function pedirDica(partida: Partida): PartidaComGiro | null {
  if (partida.fase !== 'pronta' && partida.fase !== 'jogando') return null;
  const giro = proximoGiroCerto(partida.cubo, [...partida.embaralhamento, ...partida.giros]);
  return giro && { giro, partida: { ...partida, usouDica: true } };
}

export function pausar(partida: Partida, agora: number): Partida {
  return partida.fase === 'jogando' ? parar(partida, 'pausada', agora) : partida;
}

export function continuar(partida: Partida, agora: number): Partida {
  if (partida.fase !== 'pausada') return partida;
  return { ...partida, fase: 'jogando', cronometro: { ...partida.cronometro, desde: agora } };
}

/** Duração da partida em milissegundos, sem as pausas. */
export function tempoDaPartida({ cronometro }: Partida, agora: number): number {
  const { acumulado, desde } = cronometro;
  return desde === null ? acumulado : acumulado + agora - desde;
}

function parar(partida: Partida, fase: 'pausada' | 'montada', agora: number): Partida {
  return {
    ...partida,
    fase,
    cronometro: { acumulado: tempoDaPartida(partida, agora), desde: null },
  };
}
