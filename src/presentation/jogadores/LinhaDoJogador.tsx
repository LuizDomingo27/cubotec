import { useRef, useState, type ReactNode } from 'react';
import type { Jogador } from '../../domain/jogadores';
import type { Progresso } from '../../domain/progresso';
import type { RecusaDeJogador } from '../../services/servicoDeJogadores';
import { Avatar } from '../componentes/Avatar';
import { IconeEditar } from '../componentes/Icones';
import { Montados } from '../componentes/Montados';
import { TEXTOS } from '../textos';
import { FormularioDeApelido } from './FormularioDeApelido';

interface Propriedades {
  readonly jogador: Jogador;
  readonly progresso: Progresso;
  readonly jogando: boolean;
  readonly editando: boolean;
  /** Se aparece no ranking. */
  readonly participa: boolean;
  readonly aoAlternarEdicao: () => void;
  readonly aoEscolher: () => void;
  readonly aoRenomear: (apelido: string) => RecusaDeJogador | null;
  /** Nulo quando este jogador não pode sair. */
  readonly aoRemover: (() => void) | null;
}

export function LinhaDoJogador(propriedades: Propriedades): ReactNode {
  const { jogador, progresso, jogando, editando, aoAlternarEdicao, aoEscolher } = propriedades;
  const lapis = useRef<HTMLButtonElement>(null);
  const fechar = () => {
    aoAlternarEdicao();
    // Sem isto, quem usa o teclado volta para o começo da página.
    lapis.current?.focus();
  };
  return (
    <li className="miolo" data-jogando={jogando}>
      <div className="linha-do-jogador">
        <button type="button" className="escolher" aria-pressed={jogando} onClick={aoEscolher}>
          <Avatar jogador={jogador} />
          <span className="apelido">{jogador.apelido}</span>
          {jogando && <span className="etiqueta">{TEXTOS.jogadores.jogando}</span>}
          <Montados progresso={progresso} />
        </button>
        <button
          ref={lapis}
          type="button"
          className="botao-redondo"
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
  participa,
  aoRenomear,
  aoRemover,
  aoFechar,
}: Propriedades & { readonly aoFechar: () => void }) {
  const [confirmando, setConfirmando] = useState(false);
  if (confirmando && aoRemover) {
    const { confirmar, confirmarNoRanking } = TEXTOS.jogadores;
    return (
      <div className="edicao" role="alertdialog" aria-label={TEXTOS.jogadores.remover}>
        <p>{(participa ? confirmarNoRanking : confirmar)(jogador.apelido)}</p>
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
