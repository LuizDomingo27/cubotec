import { buscarNivel, type Nivel } from '../../src/domain/niveis';

/** Um nível pelo tamanho do cubo: `nivelDoTamanho(3)` é o 3×3. */
export function nivelDoTamanho(tamanho: number): Nivel {
  const achado = buscarNivel(`${tamanho}x${tamanho}`);
  if (!achado) throw new Error(`Não existe o nível do ${tamanho}×${tamanho}`);
  return achado;
}
