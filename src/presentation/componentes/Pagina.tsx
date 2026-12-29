import type { ReactNode } from 'react';
import type { Jogador } from '../../domain/jogadores';
import { ENDERECO_DOS_JOGADORES, enderecoDosNiveis, enderecoDosTempos, type Rota } from '../rota';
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
  const atual = (cada: Propriedades['tela']) => (cada === tela ? 'page' : undefined);
  return (
    <div className={`pagina tela-${tela}`}>
      <header className="topo">
        <span className="marca">
          <img src="/icone.svg" alt="" width="32" height="32" />
          {TEXTOS.jogo}
        </span>
        <nav className="navegacao" aria-label={TEXTOS.navegacao}>
          <a href={enderecoDosNiveis(tamanho)} aria-current={atual('niveis')}>
            <IconeNiveis />
            {TEXTOS.niveis.titulo}
          </a>
          <a href={enderecoDosTempos(tamanho)} aria-current={atual('tempos')}>
            <IconeTempos />
            {TEXTOS.tempos.titulo}
          </a>
          <a
            className="quem-joga"
            href={ENDERECO_DOS_JOGADORES}
            aria-label={TEXTOS.jogadores.trocar(jogador.apelido)}
            aria-current={atual('jogadores')}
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
