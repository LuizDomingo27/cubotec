import { giroContrario, type Giro } from '../../src/domain/cubo';

/**
 * Giros que montam o cubo sem ser só o embaralhamento de trás para a frente, que o
 * servidor recusa: no lugar do último giro, as outras camadas giram para o lado contrário.
 */
export function montarPorOutroCaminho(embaralhamento: readonly Giro[], tamanho: number): Giro[] {
  const volta = embaralhamento.toReversed().map(giroContrario);
  const ultimo = volta.pop();
  if (!ultimo) return [];
  const outras = Array.from({ length: tamanho }, (_, camada) => ({
    ...giroContrario(ultimo),
    camada,
  }));
  return [...volta, ...outras.filter(({ camada }) => camada !== ultimo.camada)];
}
