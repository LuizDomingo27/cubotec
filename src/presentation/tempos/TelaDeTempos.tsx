import type { ReactNode } from 'react';
import { NIVEIS } from '../../domain/niveis';
import { nivelSugerido } from '../../domain/progresso';
import { classificar, type ProgressoDoJogador } from '../../domain/tabela';
import type { Tema } from '../../domain/temas';
import type { EstadoDosJogadores } from '../../services/servicoDeJogadores';
import { QuadroDoJogador } from '../componentes/QuadroDoJogador';
import { CuboDesenhado } from '../desenho/CuboDesenhado';
import { enderecoDosNiveis } from '../rota';
import { TEXTOS } from '../textos';
import { PaginaDeTempos } from './PaginaDeTempos';
import { TabelaDoNivel } from './TabelaDoNivel';

interface Propriedades {
  readonly estado: EstadoDosJogadores;
  readonly todos: readonly ProgressoDoJogador[];
  readonly tema: Tema;
}

/** Os recordes de todos os jogadores do aparelho, nível a nível. */
export function TelaDeTempos({ estado, todos, tema }: Propriedades): ReactNode {
  const { jogador: quemJoga, progresso } = estado;
  const tabelas = NIVEIS.map((nivel) => ({ nivel, tempos: classificar(todos, nivel) }));
  return (
    <PaginaDeTempos aba="aparelho" jogador={quemJoga} quadro={<QuadroDoJogador estado={estado} />}>
      {tabelas.some(({ tempos }) => tempos.length > 0) ? (
        <div className="tabela-de-tempos">
          {tabelas.map(({ nivel, tempos }) => (
            <TabelaDoNivel
              key={nivel.id}
              nivel={nivel}
              tema={tema}
              montado={progresso.has(nivel.id)}
              vazio={TEXTOS.tempos.semTempo}
              linhas={tempos.map(({ jogador, tempo }, indice) => ({
                chave: jogador.id,
                lugar: indice + 1,
                apelido: jogador.apelido,
                tempo,
                minha: jogador.id === quemJoga.id,
              }))}
            />
          ))}
        </div>
      ) : (
        <div className="cartao sem-tempos">
          <CuboDesenhado nivel={nivelSugerido(progresso)} tema={tema} montado={false} comSimbolos />
          <p>{TEXTOS.tempos.vazio}</p>
          <a className="botao" href={enderecoDosNiveis()}>
            {TEXTOS.partida.verNiveis}
          </a>
        </div>
      )}
    </PaginaDeTempos>
  );
}
