import { BANCOS, LINGUAGENS, type Colecao } from './colecoes';

export interface Nivel {
  /** Identifica o nível nos recordes salvos: não pode mudar depois de publicado. */
  readonly id: string;
  readonly tamanho: number;
  readonly numero: number;
  /** Quantidade de giros do embaralhamento. */
  readonly giros: number;
  readonly colecao: Colecao;
}

const GIROS_DO_2X2 = [1, 2, 3, 4, 5, 6, 8, 11];

export const NIVEIS: readonly Nivel[] = GIROS_DO_2X2.map((giros, indice) => ({
  id: `2x2-${indice + 1}`,
  tamanho: 2,
  numero: indice + 1,
  giros,
  colecao: indice % 2 === 0 ? LINGUAGENS : BANCOS,
}));

export function buscarNivel(id: string): Nivel | null {
  return NIVEIS.find((nivel) => nivel.id === id) ?? null;
}

/** O nível que vem depois, ou nulo no último. */
export function nivelSeguinte(nivel: Nivel): Nivel | null {
  return NIVEIS[NIVEIS.indexOf(nivel) + 1] ?? null;
}

/** O último nível do tamanho, com o embaralhamento completo. */
export function ehMestre({ numero }: Nivel): boolean {
  return numero === GIROS_DO_2X2.length;
}
