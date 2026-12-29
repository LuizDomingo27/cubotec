export interface Nivel {
  /** Identifica o nível nos recordes salvos: não pode mudar depois de publicado. */
  readonly id: string;
  readonly numero: number;
  readonly tamanho: number;
  /** Quantidade de giros do embaralhamento. */
  readonly giros: number;
}

/** O tamanho do cubo é o nível. Os giros só garantem que ele comece bem embaralhado. */
export const NIVEIS: readonly [Nivel, ...Nivel[]] = [
  { id: '2x2', numero: 1, tamanho: 2, giros: 11 },
  { id: '3x3', numero: 2, tamanho: 3, giros: 20 },
  { id: '4x4', numero: 3, tamanho: 4, giros: 40 },
  { id: '5x5', numero: 4, tamanho: 5, giros: 60 },
];

export function buscarNivel(id: string): Nivel | null {
  return NIVEIS.find((nivel) => nivel.id === id) ?? null;
}

/** O nível que precisa ser montado antes deste, ou nulo no primeiro do jogo. */
export function nivelQueLibera({ numero }: Nivel): Nivel | null {
  return NIVEIS.find((outro) => outro.numero === numero - 1) ?? null;
}

/** O nível que este libera, ou nulo no último. */
export function proximoNivel({ numero }: Nivel): Nivel | null {
  return NIVEIS.find((outro) => outro.numero === numero + 1) ?? null;
}
