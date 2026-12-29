import type { ReactNode } from 'react';
import { niveisDoTamanho, type Nivel } from '../../domain/niveis';
import { classificar, type ProgressoDoJogador } from '../../domain/tabela';
import type { EstadoDosJogadores } from '../../services/servicoDeJogadores';
import { AbasDeTamanho } from '../componentes/AbasDeTamanho';
import { Pagina } from '../componentes/Pagina';
import { CuboDesenhado } from '../desenho/CuboDesenhado';
import { formatarTempo } from '../formatarTempo';
import { enderecoDosNiveis, enderecoDosTempos } from '../rota';
import { nomeDoNivel, TEXTOS } from '../textos';
import './tempos.css';

interface Propriedades {
  readonly estado: EstadoDosJogadores;
  readonly todos: readonly ProgressoDoJogador[];
  readonly tamanho: number;
}

/** Os recordes de todos os jogadores do aparelho, nível a nível. */
export function TelaDeTempos({ estado, todos, tamanho }: Propriedades): ReactNode {
  const { jogador, progresso } = estado;
  const niveis = niveisDoTamanho(tamanho);
  const [primeiro] = niveis;
  const alguemTemTempo = niveis.some((nivel) => classificar(todos, nivel).length > 0);
  return (
    <Pagina tela="tempos" jogador={jogador} tamanho={tamanho}>
      <div className="cabeca-da-pagina">
        <h1>{TEXTOS.tempos.titulo}</h1>
        <p className="apagado">{TEXTOS.tempos.explicacao}</p>
      </div>
      <AbasDeTamanho tamanho={tamanho} progresso={progresso} enderecoDe={enderecoDosTempos} />
      <div key={tamanho} className="conteudo-da-aba">
        {alguemTemTempo ? (
          <div className="tabela-de-tempos">
            {niveis.map((nivel) => (
              <TemposDoNivel
                key={nivel.id}
                nivel={nivel}
                todos={todos}
                quemJoga={jogador.id}
                montado={progresso.has(nivel.id)}
              />
            ))}
          </div>
        ) : (
          <div className="sem-tempos">
            {primeiro && <CuboDesenhado nivel={primeiro} montado={false} comSimbolos />}
            <p>{TEXTOS.tempos.vazio(tamanho)}</p>
            <a className="botao" href={enderecoDosNiveis(tamanho)}>
              {TEXTOS.partida.verNiveis}
            </a>
          </div>
        )}
      </div>
    </Pagina>
  );
}

interface PropriedadesDoNivel {
  readonly nivel: Nivel;
  readonly todos: readonly ProgressoDoJogador[];
  /** O identificador de quem está jogando. */
  readonly quemJoga: string;
  /** Se quem está jogando já montou este nível. */
  readonly montado: boolean;
}

function TemposDoNivel({ nivel, todos, quemJoga, montado }: PropriedadesDoNivel) {
  const tempos = classificar(todos, nivel);
  return (
    <section className="tempos-do-nivel" data-vazio={tempos.length === 0}>
      <header>
        <CuboDesenhado nivel={nivel} montado={montado} />
        <h2>{nomeDoNivel(nivel)}</h2>
        <p className="apagado">{tempos.length > 0 ? nivel.colecao.nome : TEXTOS.tempos.semTempo}</p>
      </header>
      {tempos.length > 0 && (
        <ol>
          {tempos.map(({ jogador, tempo }, indice) => (
            <li key={jogador.id} data-jogando={jogador.id === quemJoga}>
              <span className="lugar">{indice + 1}</span>
              <span className="apelido">{jogador.apelido}</span>
              <span className="tempo">{formatarTempo(tempo)}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
