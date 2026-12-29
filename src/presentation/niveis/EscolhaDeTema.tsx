import type { ReactNode } from 'react';
import { NIVEIS } from '../../domain/niveis';
import { TEMAS, type Tema } from '../../domain/temas';
import { CuboDesenhado } from '../desenho/CuboDesenhado';
import { TEXTOS } from '../textos';
import './temas.css';

interface Propriedades {
  readonly tema: Tema;
  readonly aoEscolher: (tema: Tema) => void;
}

/** Neste tamanho, as peças de um cubo maior não apareceriam. */
const AMOSTRA = NIVEIS[0];

/** Os símbolos do cubo. Valem para todos os níveis, sem mudar a dificuldade. */
export function EscolhaDeTema({ tema, aoEscolher }: Propriedades): ReactNode {
  return (
    <fieldset className="grupo">
      <legend className="titulo-do-grupo">
        <h2>{TEXTOS.tema.titulo}</h2>
      </legend>
      <div className="lista-de-temas">
        {TEMAS.map((cada) => (
          <label key={cada.id} className="opcao miolo tema">
            <input
              type="radio"
              name="tema"
              checked={cada.id === tema.id}
              onChange={() => aoEscolher(cada)}
            />
            <CuboDesenhado nivel={AMOSTRA} tema={cada} montado />
            <span className="nome">{cada.nome}</span>
            <span className="exemplos">{TEXTOS.tema.exemplos(cada)}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
