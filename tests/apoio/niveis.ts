import { buscarNivel, type Nivel } from '../../src/domain/niveis';

/** Um nível do 2×2 pelo número, ou de qualquer tamanho pelo identificador. */
export function nivel(qual: number | string): Nivel {
  const id = typeof qual === 'number' ? `2x2-${qual}` : qual;
  const achado = buscarNivel(id);
  if (!achado) throw new Error(`Não existe o nível ${id}`);
  return achado;
}
