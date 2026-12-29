import type { ReactNode } from 'react';
import { NIVEIS, type Nivel } from '../../domain/niveis';
import { nivelSugerido } from '../../domain/progresso';
import { classificar, type ProgressoDoJogador } from '../../domain/tabela';
import type { Tema } from '../../domain/temas';
import type { EstadoDosJogadores } from '../../services/servicoDeJogadores';
import { Pagina } from '../componentes/Pagina';
import { CuboDesenhado } from '../desenho/CuboDesenhado';
import { formatarTempo } from '../formatarTempo';
import { enderecoDosNiveis } from '../rota';
import { nomeDoNivel, nomeDoTamanho, TEXTOS } from '../textos';
import './tempos.css';

interface Propriedades {
  readonly estado: EstadoDosJogadores;
  readonly todos: readonly ProgressoDoJogador[];
  readonly tema: Tema;
}

/** Os recordes de todos os jogadores do aparelho, nível a nível. */
export function TelaDeTempos({ estado, todos, tema }: Propriedades): ReactNode {
  const { jogador, progresso } = estado;
  const alguemTemTempo = NIVEIS.some((nivel) => classificar(todos, nivel).length > 0);
  return (
    <Pagina tela="tempos" jogador={jogador}>
      <div className="cabeca-da-pagina">
        <h1>{TEXTOS.tempos.titulo}</h1>
        <p className="apagado">{TEXTOS.tempos.explicacao}</p>
      </div>
      {alguemTemTempo ? (
        <div className="tabela-de-tempos">
          {NIVEIS.map((nivel) => (
            <TemposDoNivel
              key={nivel.id}
              nivel={nivel}
              tema={tema}
              todos={todos}
              quemJoga={jogador.id}
              montado={progresso.has(nivel.id)}
            />
          ))}
        </div>
      ) : (
        <div className="sem-tempos">
          <CuboDesenhado nivel={nivelSugerido(progresso)} tema={tema} montado={false} comSimbolos />
          <p>{TEXTOS.tempos.vazio}</p>
          <a className="botao" href={enderecoDosNiveis()}>
            {TEXTOS.partida.verNiveis}
          </a>
        </div>
      )}
    </Pagina>
  );
}

interface PropriedadesDoNivel {
  readonly nivel: Nivel;
  readonly tema: Tema;
  readonly todos: readonly ProgressoDoJogador[];
  /** O identificador de quem está jogando. */
  readonly quemJoga: string;
  /** Se quem está jogando já montou este nível. */
  readonly montado: boolean;
}

function TemposDoNivel({ nivel, tema, todos, quemJoga, montado }: PropriedadesDoNivel) {
  const tempos = classificar(todos, nivel);
  return (
    <section className="tempos-do-nivel" data-vazio={tempos.length === 0}>
      <header>
        <CuboDesenhado nivel={nivel} tema={tema} montado={montado} />
        <h2>{nomeDoTamanho(nivel)}</h2>
        <p className="apagado">{tempos.length > 0 ? nomeDoNivel(nivel) : TEXTOS.tempos.semTempo}</p>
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
