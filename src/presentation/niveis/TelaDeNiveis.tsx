import type { ReactNode } from 'react';
import { NIVEIS, niveisDoTamanho, nivelQueLibera, type Nivel } from '../../domain/niveis';
import { estaLiberado, nivelSugerido, type Progresso } from '../../domain/progresso';
import type { EstadoDosJogadores } from '../../services/servicoDeJogadores';
import { AbasDeTamanho } from '../componentes/AbasDeTamanho';
import { IconeJogador } from '../componentes/Icones';
import { formatarTempo } from '../formatarTempo';
import {
  ENDERECO_DOS_JOGADORES,
  enderecoDoNivel,
  enderecoDosNiveis,
  enderecoDosTempos,
} from '../rota';
import { TEXTOS } from '../textos';
import './niveis.css';

interface Propriedades {
  readonly estado: EstadoDosJogadores;
  /** Nulo mostra o tamanho em que o jogador está. */
  readonly tamanho: number | null;
  readonly convite: ReactNode;
}

export function TelaDeNiveis({ estado, tamanho, convite }: Propriedades): ReactNode {
  const { jogador, progresso, guardando } = estado;
  const sugerido = nivelSugerido(progresso);
  const aberto = tamanho ?? sugerido.tamanho;
  return (
    <main className="tela-niveis">
      <header className="topo">
        <h1 className="marca">{TEXTOS.jogo}</h1>
        <nav className="atalhos">
          <a href={enderecoDosTempos(aberto)}>{TEXTOS.tempos.titulo}</a>
          <a href={ENDERECO_DOS_JOGADORES} aria-label={TEXTOS.jogadores.trocar(jogador.apelido)}>
            <IconeJogador />
            {jogador.apelido}
          </a>
        </nav>
      </header>

      <section className="placar">
        <p className="apagado">{TEXTOS.niveis.montados}</p>
        <p className="visor">
          {progresso.size}/{NIVEIS.length}
        </p>
        {!guardando && (
          <p className="alerta" role="status">
            {TEXTOS.niveis.semGuardar}
          </p>
        )}
        <a className="botao principal" href={enderecoDoNivel(sugerido)}>
          {TEXTOS.niveis.jogar(sugerido)}
        </a>
        {convite}
      </section>

      <section className="niveis">
        <AbasDeTamanho tamanho={aberto} progresso={progresso} enderecoDe={enderecoDosNiveis} />
        <ListaDeNiveis key={aberto} tamanho={aberto} progresso={progresso} sugerido={sugerido} />
      </section>

      <p className="sem-ligacao">{TEXTOS.semLigacao}</p>
    </main>
  );
}

interface PropriedadesDaLista {
  readonly tamanho: number;
  readonly progresso: Progresso;
  readonly sugerido: Nivel;
}

function ListaDeNiveis({ tamanho, progresso, sugerido }: PropriedadesDaLista) {
  const niveis = niveisDoTamanho(tamanho);
  const [primeiro] = niveis;
  const chave = primeiro && !estaLiberado(progresso, primeiro) && nivelQueLibera(primeiro);
  return (
    <div className="conteudo-da-aba">
      {chave && <p className="fechados">{TEXTOS.niveis.fechados(tamanho, chave)}</p>}
      <ol className="lista-de-niveis" aria-label={TEXTOS.niveis.lista(tamanho)}>
        {niveis.map((nivel) => (
          <li key={nivel.id} data-estado={estadoDoNivel(progresso, nivel, sugerido)}>
            <LinhaDoNivel nivel={nivel} progresso={progresso} />
          </li>
        ))}
      </ol>
    </div>
  );
}

interface PropriedadesDaLinha {
  readonly nivel: Nivel;
  readonly progresso: Progresso;
}

function LinhaDoNivel({ nivel, progresso }: PropriedadesDaLinha) {
  const conteudo = (
    <>
      <span className="numero">{TEXTOS.niveis.numero(nivel)}</span>
      <span className="descricao">{TEXTOS.niveis.descricao(nivel)}</span>
      <span className="tempo">{tempoDaLinha(nivel, progresso)}</span>
    </>
  );
  if (!estaLiberado(progresso, nivel)) return <div className="linha">{conteudo}</div>;
  return (
    <a className="linha" href={enderecoDoNivel(nivel)}>
      {conteudo}
    </a>
  );
}

function tempoDaLinha(nivel: Nivel, progresso: Progresso): string {
  if (!estaLiberado(progresso, nivel)) return TEXTOS.niveis.fechado;
  const recorde = progresso.get(nivel.id);
  if (recorde === undefined) return TEXTOS.niveis.aberto;
  return recorde === null ? TEXTOS.niveis.comDica : formatarTempo(recorde);
}

function estadoDoNivel(progresso: Progresso, nivel: Nivel, sugerido: Nivel) {
  if (nivel === sugerido) return 'atual';
  if (progresso.has(nivel.id)) return 'feito';
  return estaLiberado(progresso, nivel) ? 'aberto' : 'fechado';
}
