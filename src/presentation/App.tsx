import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import type { Nivel } from '../domain/niveis';
import { estaLiberado, type Resultado } from '../domain/progresso';
import type { Instalacao } from '../services/instalacao';
import type { ParticipacaoNoRanking } from '../services/participacaoNoRanking';
import type { ServicoDeJogadores } from '../services/servicoDeJogadores';
import type { ServicoDePreferencias } from '../services/servicoDePreferencias';
import type { Sons } from '../services/sons';
import { TelaDeJogadores } from './jogadores/TelaDeJogadores';
import { ConviteParaInstalar } from './niveis/ConviteParaInstalar';
import { TelaDeNiveis } from './niveis/TelaDeNiveis';
import { TelaDeRanking } from './ranking/TelaDeRanking';
import { useRota, type Rota } from './rota';
import { TelaDeTempos } from './tempos/TelaDeTempos';
import { nomeDoNivel, nomeDoTamanho, TEXTOS } from './textos';

// O 3D é a parte pesada do jogo: a lista de níveis abre sem esperar por ele.
const carregarTelaDeJogo = () => import('./jogo/TelaDeJogo');
const TelaDeJogo = lazy(() =>
  carregarTelaDeJogo().then((modulo) => ({ default: modulo.TelaDeJogo })),
);

export interface Servicos {
  readonly jogadores: ServicoDeJogadores;
  readonly preferencias: ServicoDePreferencias;
  readonly ranking: ParticipacaoNoRanking;
  readonly sons: Sons;
  readonly instalacao: Instalacao;
}

export function App({ servicos }: { readonly servicos: Servicos }): ReactNode {
  const { jogadores, preferencias, ranking, instalacao } = servicos;
  const pedida = useRota();
  const estado = useSyncExternalStore(jogadores.assinar, jogadores.ver);
  const { dispensouInstalacao, tema } = useSyncExternalStore(
    preferencias.assinar,
    preferencias.ver,
  );
  const { progresso } = estado;
  // O endereço de um nível fechado mostra o que falta para abrir.
  const fechado = pedida.tela === 'jogo' && !estaLiberado(progresso, pedida.nivel);
  const rota: Rota = fechado ? { ...pedida, tela: 'niveis' } : pedida;

  useEffect(() => {
    document.title = tituloDa(rota);
  });

  useEffect(() => {
    scrollTo(0, 0);
  }, [rota.tela]);

  useEffect(() => {
    // Adianta a tela de jogo. Se falhar aqui, ela é pedida de novo ao abrir um nível.
    carregarTelaDeJogo().catch(reportError);
  }, []);

  switch (rota.tela) {
    case 'jogo':
      return (
        <Jogo
          // Outra aba pode remover quem joga: a partida dele não passa para o próximo jogador.
          key={`${estado.jogador.id}:${rota.nivel.id}`}
          nivel={rota.nivel}
          servicos={servicos}
        />
      );
    case 'jogadores':
      return <TelaDeJogadores servico={jogadores} estado={estado} ranking={ranking} />;
    case 'tempos':
      return <TelaDeTempos estado={estado} todos={jogadores.progressoDeTodos()} tema={tema} />;
    case 'ranking':
      return <TelaDeRanking estado={estado} ranking={ranking} tema={tema} />;
    case 'niveis': {
      // Quem ainda não montou nenhum nível não sabe se quer o jogo na tela inicial.
      const convidar = progresso.size > 0 && !dispensouInstalacao;
      return (
        <TelaDeNiveis
          estado={estado}
          nivel={rota.nivel}
          tema={tema}
          aoEscolherTema={(escolhido) => preferencias.escolherTema(escolhido)}
          convite={
            convidar && (
              <ConviteParaInstalar
                instalacao={instalacao}
                aoDispensar={() => preferencias.dispensarInstalacao()}
              />
            )
          }
        />
      );
    }
  }
}

interface PropriedadesDoJogo {
  readonly nivel: Nivel;
  readonly servicos: Servicos;
}

function Jogo({ nivel, servicos }: PropriedadesDoJogo) {
  const { jogadores, preferencias, ranking, sons } = servicos;
  const { jogador, progresso } = useSyncExternalStore(jogadores.assinar, jogadores.ver);
  const { mudo } = useSyncExternalStore(preferencias.assinar, preferencias.ver);
  // Se outra aba escolher outro tema, a partida aberta segue com o dela.
  const [{ tema }] = useState(preferencias.ver);
  // Do mesmo jeito, entrar no ranking ou sair dele vale a partir da próxima.
  const [contato] = useState(() => ranking.paraAPartida(jogador, nivel));
  const guardarVitoria = useCallback(
    (resultado: Resultado) => jogadores.concluir(nivel, resultado).novoRecorde,
    [jogadores, nivel],
  );
  const alternarSom = () => {
    preferencias.alternarSom();
    // Quem liga o som ouve na hora que ele voltou. Silenciado, isto não faz nada.
    sons.encaixe();
  };
  return (
    <Suspense fallback={<p className="carregando">{TEXTOS.carregando}</p>}>
      <TelaDeJogo
        nivel={nivel}
        tema={tema}
        recorde={progresso.get(nivel.id) ?? null}
        aoVencer={guardarVitoria}
        ranking={contato}
        sons={sons}
        mudo={mudo}
        aoAlternarSom={alternarSom}
      />
    </Suspense>
  );
}

function tituloDa(rota: Rota): string {
  switch (rota.tela) {
    case 'jogo': {
      const { nivel } = rota;
      return `${nomeDoNivel(nivel)}, ${nomeDoTamanho(nivel)} · ${TEXTOS.jogo}`;
    }
    case 'jogadores':
      return `${TEXTOS.jogadores.titulo} · ${TEXTOS.jogo}`;
    case 'tempos':
      return `${TEXTOS.tempos.titulo} · ${TEXTOS.jogo}`;
    case 'ranking':
      return `${TEXTOS.ranking.titulo} · ${TEXTOS.jogo}`;
    case 'niveis':
      return TEXTOS.jogo;
  }
}
