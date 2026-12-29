import type { ReactNode } from 'react';
import type { Jogador } from '../../domain/jogadores';
import { Pagina } from '../componentes/Pagina';
import { ENDERECO_DO_RANKING, ENDERECO_DOS_TEMPOS, seguirSemEmpilhar } from '../rota';
import { TEXTOS } from '../textos';
import './tempos.css';

interface Propriedades {
  readonly aba: 'aparelho' | 'ranking';
  readonly jogador: Jogador;
  readonly children: ReactNode;
}

const ABAS = [
  { aba: 'aparelho', endereco: ENDERECO_DOS_TEMPOS, nome: TEXTOS.tempos.aparelho },
  { aba: 'ranking', endereco: ENDERECO_DO_RANKING, nome: TEXTOS.ranking.titulo },
] as const;

const EXPLICACOES = {
  aparelho: TEXTOS.tempos.explicacao,
  ranking: TEXTOS.ranking.explicacao,
};

/** A moldura da tabela de tempos, que é do aparelho, e do ranking, que é de todos. */
export function PaginaDeTempos({ aba, jogador, children }: Propriedades): ReactNode {
  return (
    <Pagina tela="tempos" jogador={jogador}>
      <div className="cabeca-da-pagina cabeca-dos-tempos">
        <h1>{TEXTOS.tempos.titulo}</h1>
        <nav className="abas" aria-label={TEXTOS.tempos.abas}>
          {ABAS.map((cada) => (
            <a
              key={cada.aba}
              href={cada.endereco}
              aria-current={cada.aba === aba ? 'page' : undefined}
              // Trocar de tabela não enche o histórico: voltar sai da tela.
              onClick={seguirSemEmpilhar}
            >
              {cada.nome}
            </a>
          ))}
        </nav>
        <p className="apagado">{EXPLICACOES[aba]}</p>
      </div>
      {children}
    </Pagina>
  );
}
