import type { ReactNode } from 'react';
import type { Jogador } from '../../domain/jogadores';
import {
  ENDERECO_DOS_JOGADORES,
  ENDERECO_DOS_TEMPOS,
  enderecoDosNiveis,
  seguirSemEmpilhar,
  type Rota,
} from '../rota';
import { TEXTOS } from '../textos';
import { Avatar } from './Avatar';
import { IconeNiveis, IconeTempos } from './Icones';
import './pagina.css';

interface Propriedades {
  /** O ranking é parte da tela de tempos. */
  readonly tela: Exclude<Rota['tela'], 'jogo' | 'ranking'>;
  readonly jogador: Jogador;
  /** O título e o quadro. Com espaço, ficam parados ao lado do conteúdo. */
  readonly lado: ReactNode;
  readonly rodape?: ReactNode;
  readonly children: ReactNode;
}

/** A moldura das telas fora do jogo. */
export function Pagina({ tela, jogador, lado, rodape, children }: Propriedades): ReactNode {
  return (
    <div className={`pagina tela-${tela}`}>
      <header className="topo-da-pagina">
        <span className="marca">
          <img src="/icone.svg" alt="" width="32" height="32" />
          {TEXTOS.jogo}
        </span>
      </header>
      <Navegacao tela={tela} jogador={jogador} />
      <main>
        <div className="lado-da-pagina">{lado}</div>
        <div className="corpo-da-pagina">{children}</div>
      </main>
      {rodape && <footer className="rodape">{rodape}</footer>}
    </div>
  );
}

function Navegacao({ tela, jogador }: Pick<Propriedades, 'tela' | 'jogador'>) {
  const atual = (cada: Propriedades['tela']) =>
    // A tela já aberta não entra de novo no histórico: o voltar pareceria quebrado.
    cada === tela ? ({ 'aria-current': 'page', onClick: seguirSemEmpilhar } as const) : {};
  return (
    <nav className="navegacao" aria-label={TEXTOS.navegacao}>
      <a href={enderecoDosNiveis()} {...atual('niveis')}>
        <IconeNiveis />
        <span className="nome-da-tela">{TEXTOS.niveis.titulo}</span>
      </a>
      <a href={ENDERECO_DOS_TEMPOS} {...atual('tempos')}>
        <IconeTempos />
        <span className="nome-da-tela">{TEXTOS.tempos.titulo}</span>
      </a>
      <a
        href={ENDERECO_DOS_JOGADORES}
        aria-label={TEXTOS.jogadores.trocar(jogador.apelido)}
        {...atual('jogadores')}
      >
        <Avatar jogador={jogador} />
        <span className="nome-da-tela apelido">{jogador.apelido}</span>
      </a>
    </nav>
  );
}
