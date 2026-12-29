import type { ReactNode } from 'react';
import type { Nivel } from '../../domain/niveis';
import type { Tema } from '../../domain/temas';
import { CuboDesenhado } from '../desenho/CuboDesenhado';
import { formatarTempo } from '../formatarTempo';
import { nomeDoNivel, nomeDoTamanho } from '../textos';

export interface LinhaDeTempo {
  readonly chave: string;
  readonly lugar: number;
  readonly apelido: string;
  /** Em milissegundos. */
  readonly tempo: number;
  /** É de quem está jogando. */
  readonly minha: boolean;
  readonly etiqueta?: string;
}

interface Propriedades {
  readonly nivel: Nivel;
  readonly tema: Tema;
  /** Se quem está jogando já montou este nível. */
  readonly montado: boolean;
  readonly linhas: readonly LinhaDeTempo[];
  /** O que dizer quando não há linhas. */
  readonly vazio: string;
}

/** Os tempos de um nível, do menor ao maior. */
export function TabelaDoNivel(propriedades: Propriedades): ReactNode {
  const { nivel, tema, montado, linhas, vazio } = propriedades;
  return (
    <section className="cartao tempos-do-nivel" data-vazio={linhas.length === 0}>
      <header className="topo-do-cartao">
        <span className="emblema">
          <CuboDesenhado nivel={nivel} tema={tema} montado={montado} />
        </span>
        <div className="nome-do-cartao">
          <h2>{nomeDoTamanho(nivel)}</h2>
          <p>{linhas.length > 0 ? nomeDoNivel(nivel) : vazio}</p>
        </div>
      </header>
      {linhas.length > 0 && (
        <ol>
          {linhas.map(({ chave, lugar, apelido, tempo, minha, etiqueta }, indice) => (
            <li
              key={chave}
              className="miolo"
              data-jogando={minha}
              // Quem está longe dos primeiros aparece separado deles.
              data-distante={lugar > indice + 1}
            >
              <span className="lugar">{lugar}</span>
              <span className="apelido">{apelido}</span>
              {etiqueta && <span className="etiqueta">{etiqueta}</span>}
              <span className="tempo">{formatarTempo(tempo)}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
