import { useSyncExternalStore, type ReactNode } from 'react';
import type { Instalacao } from '../../services/instalacao';
import { TEXTOS } from '../textos';

interface Propriedades {
  readonly instalacao: Instalacao;
  readonly aoDispensar: () => void;
}

/** Só aparece onde dá para instalar. No iPhone, explica o caminho, que só o jogador pode fazer. */
export function ConviteParaInstalar({ instalacao, aoDispensar }: Propriedades): ReactNode {
  const forma = useSyncExternalStore(instalacao.assinar, instalacao.ver);
  if (forma === 'nenhuma') return null;
  return (
    <aside className="convite">
      <p>{TEXTOS.instalar[forma]}</p>
      <div className="respostas">
        {forma === 'botao' && (
          <button
            type="button"
            className="botao"
            onClick={() => void instalacao.instalar().catch(reportError)}
          >
            {TEXTOS.instalar.aceitar}
          </button>
        )}
        <button type="button" className="botao discreto" onClick={aoDispensar}>
          {forma === 'botao' ? TEXTOS.instalar.recusar : TEXTOS.instalar.entendi}
        </button>
      </div>
    </aside>
  );
}
