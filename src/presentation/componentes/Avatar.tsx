import type { CSSProperties, ReactNode } from 'react';
import type { Jogador } from '../../domain/jogadores';
import { CORES } from '../cubo3d/simbolos';

/** A inicial do jogador em um adesivo do cubo. A cor vem do identificador, e não do apelido. */
export function Avatar({ jogador }: { readonly jogador: Jogador }): ReactNode {
  const [inicial = ''] = jogador.apelido;
  const soma = [...jogador.id].reduce((total, letra) => total + letra.charCodeAt(0), 0);
  // O `as` é porque o tipo do React não conhece variáveis de CSS.
  const estilo = { '--cor': CORES[soma % CORES.length] } as CSSProperties;
  return (
    <span className="avatar" style={estilo} aria-hidden="true">
      {inicial.toUpperCase()}
    </span>
  );
}
