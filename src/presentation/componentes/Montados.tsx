import type { CSSProperties, ReactNode } from 'react';
import { NIVEIS } from '../../domain/niveis';
import type { Progresso } from '../../domain/progresso';
import './montados.css';

/** Quantos níveis do jogo o jogador já montou, em número e em barra. */
export function Montados({ progresso }: { readonly progresso: Progresso }): ReactNode {
  // O `as` é porque o tipo do React não conhece variáveis de CSS.
  const estilo = { '--parte': progresso.size / NIVEIS.length } as CSSProperties;
  return (
    <span className="montados" style={estilo}>
      <span className="quantos">
        {progresso.size}/{NIVEIS.length}
      </span>
      <span className="trilho" />
    </span>
  );
}
