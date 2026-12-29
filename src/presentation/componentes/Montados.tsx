import type { ReactNode } from 'react';
import { NIVEIS } from '../../domain/niveis';
import type { Progresso } from '../../domain/progresso';
import { variaveisDeCss } from './variaveisDeCss';
import './montados.css';

/** Quantos níveis do jogo o jogador já montou, em número e em barra. */
export function Montados({ progresso }: { readonly progresso: Progresso }): ReactNode {
  const estilo = variaveisDeCss({ '--parte': progresso.size / NIVEIS.length });
  return (
    <span className="montados" style={estilo}>
      <span className="quantos">
        {progresso.size}/{NIVEIS.length}
      </span>
      <span className="trilho" />
    </span>
  );
}
