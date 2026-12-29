import { useCallback, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import { formatarTempo } from '../formatarTempo';
import { TEXTOS } from '../textos';
import type { ControleDaPartida } from './controleDaPartida';

const ATUALIZAR_A_CADA_MS = 50;

interface Propriedades {
  readonly controle: ControleDaPartida;
  readonly contando: boolean;
}

/** Fica separado da tela para que só ele seja redesenhado a cada décimo. */
export function Cronometro({ controle, contando }: Propriedades): ReactNode {
  const assinar = useCallback(
    (avisar: () => void) => {
      if (!contando) return () => undefined;
      const relogio = setInterval(avisar, ATUALIZAR_A_CADA_MS);
      return () => clearInterval(relogio);
    },
    [contando],
  );
  const tempo = useSyncExternalStore(assinar, () => formatarTempo(controle.tempo()));
  // O CSS encolhe o tempo quando ele ganha mais um algarismo.
  // O `as` é porque o tipo do React não conhece variáveis de CSS.
  const estilo = { '--letras': tempo.length } as CSSProperties;
  return (
    <div className="tempo-da-partida">
      <p className="visor" role="timer" aria-label={TEXTOS.partida.tempo} style={estilo}>
        {tempo}
      </p>
    </div>
  );
}
