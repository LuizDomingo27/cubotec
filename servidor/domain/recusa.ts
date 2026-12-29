import type { Recusa } from '../../src/domain/ranking';

/** Um pedido que o servidor entendeu e não vai atender. O motivo pode ir para o jogador. */
export class RecusaError extends Error {
  constructor(
    readonly motivo: Recusa,
    detalhe: string,
  ) {
    super(detalhe);
    this.name = 'RecusaError';
  }
}
