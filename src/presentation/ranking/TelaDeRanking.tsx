import type { ReactNode } from 'react';
import { NIVEIS, type Nivel } from '../../domain/niveis';
import type { Tema } from '../../domain/temas';
import type { ParticipacaoNoRanking } from '../../services/participacaoNoRanking';
import type { EstadoDosJogadores } from '../../services/servicoDeJogadores';
import { PaginaDeTempos } from '../tempos/PaginaDeTempos';
import { TabelaDoNivel, type LinhaDeTempo } from '../tempos/TabelaDoNivel';
import { TEXTOS } from '../textos';
import { Participacao } from './Participacao';
import { useBuscaDoRanking, type Busca } from './useBuscaDoRanking';
import './ranking.css';

interface Propriedades {
  readonly estado: EstadoDosJogadores;
  readonly ranking: ParticipacaoNoRanking;
  readonly tema: Tema;
}

/** Os melhores tempos do mundo todo, nível a nível, entre quem quis aparecer. */
export function TelaDeRanking({ estado, ranking, tema }: Propriedades): ReactNode {
  const { jogador, progresso } = estado;
  const { busca, buscarDeNovo } = useBuscaDoRanking(ranking, jogador);
  return (
    <PaginaDeTempos
      aba="ranking"
      jogador={jogador}
      quadro={<Participacao key={jogador.id} ranking={ranking} jogador={jogador} />}
    >
      {busca.fase === 'semContato' ? (
        <div className="cartao sem-tempos" role="status">
          <p>{TEXTOS.ranking.semContato}</p>
          <button type="button" className="botao" onClick={buscarDeNovo}>
            {TEXTOS.ranking.tentarDeNovo}
          </button>
        </div>
      ) : (
        <div className="tabela-de-tempos" aria-busy={busca.fase === 'buscando'}>
          {NIVEIS.map((nivel) => (
            <TabelaDoNivel
              key={nivel.id}
              nivel={nivel}
              tema={tema}
              montado={progresso.has(nivel.id)}
              linhas={linhasDo(nivel, busca)}
              vazio={TEXTOS.ranking[busca.fase === 'pronta' ? 'ninguem' : 'buscando']}
            />
          ))}
        </div>
      )}
    </PaginaDeTempos>
  );
}

/** Os primeiros e, se o jogador estiver depois deles, a linha dele no fim. */
function linhasDo(nivel: Nivel, busca: Busca): LinhaDeTempo[] {
  const niveis = busca.fase === 'pronta' ? busca.niveis : [];
  const doNivel = niveis.find((cada) => cada.nivel === nivel.id);
  if (!doNivel) return [];
  const { melhores, meu } = doNivel;
  const primeiros = melhores.map((tempo, indice) => ({ ...tempo, lugar: indice + 1 }));
  const todos = meu && meu.lugar > melhores.length ? [...primeiros, meu] : primeiros;
  return todos.map((linha) => {
    const minha = linha.lugar === meu?.lugar;
    return {
      ...linha,
      chave: String(linha.lugar),
      minha,
      ...(minha && { etiqueta: TEXTOS.ranking.voce }),
    };
  });
}
