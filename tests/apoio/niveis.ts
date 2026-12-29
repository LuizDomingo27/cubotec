import { buscarNivel, type Nivel } from '../../src/domain/niveis';

export function nivel(numero: number): Nivel {
  const achado = buscarNivel(`2x2-${numero}`);
  if (!achado) throw new Error(`Não existe o nível ${numero}`);
  return achado;
}
