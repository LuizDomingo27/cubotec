import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import type { Nivel } from '../domain/niveis';
import { estaLiberado, nivelSugerido, type Resultado } from '../domain/progresso';
import type { Instalacao } from '../services/instalacao';
import type { ServicoDeJogadores } from '../services/servicoDeJogadores';
import type { ServicoDePreferencias } from '../services/servicoDePreferencias';
import type { Sons } from '../services/sons';
import { TelaDeJogadores } from './jogadores/TelaDeJogadores';
import { ConviteParaInstalar } from './niveis/ConviteParaInstalar';
import { TelaDeNiveis } from './niveis/TelaDeNiveis';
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
  readonly sons: Sons;
  readonly instalacao: Instalacao;
}

export function App({ servicos }: { readonly servicos: Servicos }): ReactNode {
  const { jogadores, preferencias, instalacao } = servicos;
  const pedida = useRota();
  const estado = useSyncExternalStore(jogadores.assinar, jogadores.ver);
  const { dispensouInstalacao } = useSyncExternalStore(preferencias.assinar, preferencias.ver);
  const { progresso } = estado;
  // O endereço de um nível fechado mostra a lista.
  const fechado = pedida.tela === 'jogo' && !estaLiberado(progresso, pedida.nivel);
  const rota: Rota = fechado ? { tela: 'niveis', tamanho: null } : pedida;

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
      return <TelaDeJogadores servico={jogadores} estado={estado} />;
    case 'tempos':
      return (
        <TelaDeTempos
          estado={estado}
          todos={jogadores.progressoDeTodos()}
          tamanho={rota.tamanho ?? nivelSugerido(progresso).tamanho}
        />
      );
    case 'niveis': {
      // Quem ainda não montou nenhum nível não sabe se quer o jogo na tela inicial.
      const convidar = progresso.size > 0 && !dispensouInstalacao;
      return (
        <TelaDeNiveis
          estado={estado}
          tamanho={rota.tamanho}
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

function Jogo({ nivel, servicos: { jogadores, preferencias, sons } }: PropriedadesDoJogo) {
  const { progresso } = useSyncExternalStore(jogadores.assinar, jogadores.ver);
  const { mudo } = useSyncExternalStore(preferencias.assinar, preferencias.ver);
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
        recorde={progresso.get(nivel.id) ?? null}
        aoVencer={guardarVitoria}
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
      return `${nomeDoTamanho(nivel.tamanho)}, ${nomeDoNivel(nivel)} · ${TEXTOS.jogo}`;
    }
    case 'jogadores':
      return `${TEXTOS.jogadores.titulo} · ${TEXTOS.jogo}`;
    case 'tempos':
      return `${TEXTOS.tempos.titulo} · ${TEXTOS.jogo}`;
    case 'niveis':
      return TEXTOS.jogo;
  }
}
