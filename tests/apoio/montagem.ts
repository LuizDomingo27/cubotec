import { giroContrario, type Giro } from '../../src/domain/cubo';

/**
 * Giros que montam o cubo sem ser só o embaralhamento de trás para a frente, que o
 * servidor recusa: no fim, o cubo inteiro vira de lado e continua montado.
 */
export function montarPorOutroCaminho(embaralhamento: readonly Giro[], tamanho: number): Giro[] {
  const virada = Array.from({ length: tamanho }, (_, camada): Giro => ({
    eixo: 'y',
    camada,
    quartos: 1,
  }));
  return [...embaralhamento.toReversed().map(giroContrario), ...virada];
}
