import type { ReactNode } from 'react';
import type { Jogador } from '../../domain/jogadores';
import {
  ENDERECO_DOS_JOGADORES,
  enderecoDosNiveis,
  enderecoDosTempos,
  seguirSemEmpilhar,
  type Rota,
} from '../rota';
import { TEXTOS } from '../textos';
import { Avatar } from './Avatar';
import { IconeNiveis, IconeTempos } from './Icones';
import './pagina.css';

interface Propriedades {
  readonly tela: Exclude<Rota['tela'], 'jogo'>;
  readonly jogador: Jogador;
  /** O tamanho aberto, que acompanha o jogador de uma tela para a outra. */
  readonly tamanho?: number;
  readonly rodape?: ReactNode;
  readonly children: ReactNode;
}

/** A moldura das telas fora do jogo. No celular, a navegação fica ao alcance do polegar. */
export function Pagina({ tela, jogador, tamanho, rodape, children }: Propriedades): ReactNode {
  const atual = (cada: Propriedades['tela']) =>
    // A tela já aberta não entra de novo no histórico: o voltar pareceria quebrado.
    cada === tela ? ({ 'aria-current': 'page', onClick: seguirSemEmpilhar } as const) : {};
  return (
    <div className={`pagina tela-${tela}`}>
      <header className="topo">
        <span className="marca">
          <img src="/icone.svg" alt="" width="32" height="32" />
          {TEXTOS.jogo}
        </span>
        <nav className="navegacao" aria-label={TEXTOS.navegacao}>
          <a href={enderecoDosNiveis(tamanho)} {...atual('niveis')}>
            <IconeNiveis />
            {TEXTOS.niveis.titulo}
          </a>
          <a href={enderecoDosTempos(tamanho)} {...atual('tempos')}>
            <IconeTempos />
            {TEXTOS.tempos.titulo}
          </a>
          <a
            className="quem-joga"
            href={ENDERECO_DOS_JOGADORES}
            aria-label={TEXTOS.jogadores.trocar(jogador.apelido)}
            {...atual('jogadores')}
          >
            <Avatar jogador={jogador} />
            <span className="apelido">{jogador.apelido}</span>
          </a>
        </nav>
      </header>
      <main>{children}</main>
      {rodape && <footer className="rodape">{rodape}</footer>}
    </div>
  );
}
