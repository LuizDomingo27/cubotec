import type { ReactNode } from 'react';
import type { EstadoDosJogadores } from '../../services/servicoDeJogadores';
import { TEXTOS } from '../textos';
import { Avatar } from './Avatar';
import { Montados } from './Montados';
import './quadroDoJogador.css';

/** Quem está jogando e quantos níveis já montou. Só aparece onde sobra espaço ao lado. */
export function QuadroDoJogador({ estado }: { readonly estado: EstadoDosJogadores }): ReactNode {
  const { jogador, progresso } = estado;
  return (
    <aside className="quadro quadro-do-jogador">
      <span className="situacao">{TEXTOS.jogadores.jogando}</span>
      <Avatar jogador={jogador} />
      <strong className="apelido">{jogador.apelido}</strong>
      <p>{TEXTOS.jogadores.montados}</p>
      <Montados progresso={progresso} />
    </aside>
  );
}
