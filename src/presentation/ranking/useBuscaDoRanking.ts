import { useEffect, useState, useSyncExternalStore } from 'react';
import type { Jogador } from '../../domain/jogadores';
import type { RankingDoNivel } from '../../domain/ranking';
import { SemContatoError, type ParticipacaoNoRanking } from '../../services/participacaoNoRanking';

export type Busca =
  | { readonly fase: 'buscando' }
  | { readonly fase: 'pronta'; readonly niveis: readonly RankingDoNivel[] }
  | { readonly fase: 'semContato' };

const BUSCANDO: Busca = { fase: 'buscando' };

interface BuscaDoRanking {
  readonly busca: Busca;
  readonly buscarDeNovo: () => void;
}

/** Busca o ranking ao abrir a tela e sempre que alguém entra nele ou sai. */
export function useBuscaDoRanking(
  ranking: ParticipacaoNoRanking,
  jogador: Jogador,
): BuscaDoRanking {
  const participantes = useSyncExternalStore(ranking.assinar, ranking.ver);
  const [busca, setBusca] = useState(BUSCANDO);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let saiu = false;
    const mostrar = (resultado: Busca) => {
      if (!saiu) setBusca(resultado);
    };
    ranking.buscarRanking(jogador).then(
      (niveis) => mostrar({ fase: 'pronta', niveis }),
      (erro: unknown) => {
        if (!(erro instanceof SemContatoError)) reportError(erro);
        mostrar({ fase: 'semContato' });
      },
    );
    return () => {
      saiu = true;
    };
  }, [ranking, jogador, participantes, tentativa]);

  const buscarDeNovo = () => {
    setBusca(BUSCANDO);
    setTentativa((anterior) => anterior + 1);
  };
  return { busca, buscarDeNovo };
}
