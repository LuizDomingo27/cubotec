import type { ReactNode } from 'react';
import { niveisDoTamanho, TAMANHOS } from '../../domain/niveis';
import type { Progresso } from '../../domain/progresso';
import { seguirSemEmpilhar } from '../rota';
import { nomeDoTamanho, TEXTOS } from '../textos';
import { variaveisDeCss } from './variaveisDeCss';
import './abas.css';

interface Propriedades {
  readonly tamanho: number;
  readonly progresso: Progresso;
  readonly enderecoDe: (tamanho: number) => string;
}

/** Os quatro tamanhos do cubo, com quantos níveis de cada um já foram montados. */
export function AbasDeTamanho({ tamanho, progresso, enderecoDe }: Propriedades): ReactNode {
  const estilo = variaveisDeCss({ '--aberta': TAMANHOS.indexOf(tamanho) });
  return (
    <nav className="abas" aria-label={TEXTOS.tamanhos} style={estilo}>
      {TAMANHOS.map((cada) => {
        const niveis = niveisDoTamanho(cada);
        const montados = niveis.filter(({ id }) => progresso.has(id)).length;
        return (
          <a
            key={cada}
            href={enderecoDe(cada)}
            aria-current={cada === tamanho ? 'page' : undefined}
            // Passear pelas abas não enche o histórico: voltar sai da tela.
            onClick={seguirSemEmpilhar}
          >
            {nomeDoTamanho(cada)}
            <small>
              {montados}/{niveis.length}
            </small>
          </a>
        );
      })}
    </nav>
  );
}
