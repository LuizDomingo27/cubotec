import { lazy, Suspense, useCallback, useEffect, useState, type ReactNode } from 'react';
import { estaLiberado, type Resultado } from '../domain/progresso';
import type { ServicoDeProgresso } from '../services/servicoDeProgresso';
import { TelaDeNiveis } from './niveis/TelaDeNiveis';
import { useNivelDoEndereco } from './rota';
import { nomeDoNivel, TEXTOS } from './textos';

// O 3D é a parte pesada do jogo: a lista de níveis abre sem esperar por ele.
const carregarTelaDeJogo = () => import('./jogo/TelaDeJogo');
const TelaDeJogo = lazy(() =>
  carregarTelaDeJogo().then((modulo) => ({ default: modulo.TelaDeJogo })),
);

interface PropriedadesDoApp {
  readonly servico: ServicoDeProgresso;
}

export function App({ servico }: PropriedadesDoApp): ReactNode {
  const pedido = useNivelDoEndereco();
  const [progresso, setProgresso] = useState(() => servico.atual());
  const nivel = pedido && estaLiberado(progresso, pedido) ? pedido : null;

  useEffect(() => {
    document.title = nivel ? `${nomeDoNivel(nivel)} · ${TEXTOS.jogo}` : TEXTOS.jogo;
  }, [nivel]);

  useEffect(() => {
    // Adianta a tela de jogo. Se falhar aqui, ela é pedida de novo ao abrir um nível.
    carregarTelaDeJogo().catch(reportError);
  }, []);

  const guardarVitoria = useCallback(
    (resultado: Resultado) => {
      if (!nivel) return false;
      const vitoria = servico.concluir(nivel, resultado);
      setProgresso(vitoria.progresso);
      return vitoria.novoRecorde;
    },
    [servico, nivel],
  );

  if (!nivel) return <TelaDeNiveis progresso={progresso} guardando={servico.guardando} />;
  return (
    <Suspense fallback={<p className="carregando">{TEXTOS.carregando}</p>}>
      <TelaDeJogo
        key={nivel.id}
        nivel={nivel}
        recorde={progresso.get(nivel.id) ?? null}
        aoVencer={guardarVitoria}
      />
    </Suspense>
  );
}
