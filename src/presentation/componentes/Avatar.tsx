import type { ReactNode } from 'react';
import type { Jogador } from '../../domain/jogadores';
import { CORES } from '../cubo3d/simbolos';
import { variaveisDeCss } from './variaveisDeCss';

/** A inicial do jogador em um adesivo do cubo. A cor vem do identificador, e não do apelido. */
export function Avatar({ jogador }: { readonly jogador: Jogador }): ReactNode {
  const [inicial = ''] = jogador.apelido;
  const soma = [...jogador.id].reduce((total, letra) => total + letra.charCodeAt(0), 0);
  const cor = CORES[soma % CORES.length] ?? CORES[0];
  return (
    <span className="avatar" style={variaveisDeCss({ '--cor': cor })} aria-hidden="true">
      {inicial.toUpperCase()}
    </span>
  );
}
