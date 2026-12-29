import { useRef, useState, type ReactNode } from 'react';
import type { Jogador } from '../../domain/jogadores';
import type { RecusaDeJogador } from '../../services/servicoDeJogadores';
import { IconeEditar } from '../componentes/Icones';
import { TEXTOS } from '../textos';
import { FormularioDeApelido } from './FormularioDeApelido';

interface Propriedades {
  readonly jogador: Jogador;
  readonly montados: string;
  readonly jogando: boolean;
  readonly editando: boolean;
  readonly aoAlternarEdicao: () => void;
  readonly aoEscolher: () => void;
  readonly aoRenomear: (apelido: string) => RecusaDeJogador | null;
  /** Nulo quando este jogador não pode sair. */
  readonly aoRemover: (() => void) | null;
}

export function LinhaDoJogador(propriedades: Propriedades): ReactNode {
  const { jogador, montados, jogando, editando, aoAlternarEdicao, aoEscolher } = propriedades;
  const lapis = useRef<HTMLButtonElement>(null);
  const fechar = () => {
    aoAlternarEdicao();
    // Sem isto, quem usa o teclado volta para o começo da página.
    lapis.current?.focus();
  };
  return (
    <li data-jogando={jogando}>
      <div className="linha-do-jogador">
        <button type="button" className="escolher" aria-pressed={jogando} onClick={aoEscolher}>
          <span className="apelido">{jogador.apelido}</span>
          <span className="apagado">{jogando ? TEXTOS.jogadores.jogando : ''}</span>
          <span className="montados">{montados}</span>
        </button>
        <button
          ref={lapis}
          type="button"
          className="botao-de-icone"
          aria-label={TEXTOS.jogadores.editar(jogador.apelido)}
          aria-expanded={editando}
          onClick={aoAlternarEdicao}
        >
          <IconeEditar />
        </button>
      </div>
      {editando && <EdicaoDoJogador {...propriedades} aoFechar={fechar} />}
    </li>
  );
}

function EdicaoDoJogador({
  jogador,
  aoRenomear,
  aoRemover,
  aoFechar,
}: Propriedades & { readonly aoFechar: () => void }) {
  const [confirmando, setConfirmando] = useState(false);
  if (confirmando && aoRemover) {
    return (
      <div className="edicao" role="alertdialog" aria-label={TEXTOS.jogadores.remover}>
        <p>{TEXTOS.jogadores.confirmar(jogador.apelido)}</p>
        <div className="respostas">
          <button type="button" className="botao" autoFocus onClick={() => setConfirmando(false)}>
            {TEXTOS.jogadores.cancelar}
          </button>
          <button type="button" className="botao perigo" onClick={aoRemover}>
            {TEXTOS.jogadores.remover}
          </button>
        </div>
      </div>
    );
  }
  const renomear = (apelido: string) => {
    const recusa = aoRenomear(apelido);
    if (!recusa) aoFechar();
    return recusa;
  };
  return (
    <div className="edicao">
      <FormularioDeApelido
        rotulo={TEXTOS.jogadores.apelido}
        acao={TEXTOS.jogadores.salvar}
        inicial={jogador.apelido}
        focar
        aoEnviar={renomear}
      />
      <div className="respostas">
        <button type="button" className="botao discreto" onClick={aoFechar}>
          {TEXTOS.jogadores.cancelar}
        </button>
        {aoRemover && (
          <button
            type="button"
            className="botao discreto perigo"
            onClick={() => setConfirmando(true)}
          >
            {TEXTOS.jogadores.remover}
          </button>
        )}
      </div>
    </div>
  );
}
