import type { ReactNode } from 'react';
import { niveisDoTamanho, type Nivel } from '../../domain/niveis';
import { classificar, type ProgressoDoJogador } from '../../domain/tabela';
import type { EstadoDosJogadores } from '../../services/servicoDeJogadores';
import { AbasDeTamanho } from '../componentes/AbasDeTamanho';
import { TopoComVolta } from '../componentes/TopoComVolta';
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
  const alguemTemTempo = niveis.some((nivel) => classificar(todos, nivel).length > 0);
  return (
    <main className="tela-corrida">
      <TopoComVolta titulo={TEXTOS.tempos.titulo} volta={enderecoDosNiveis(tamanho)} />
      <AbasDeTamanho tamanho={tamanho} progresso={progresso} enderecoDe={enderecoDosTempos} />
      <div key={tamanho} className="conteudo-da-aba">
        {alguemTemTempo ? (
          niveis.map((nivel) => (
            <TemposDoNivel key={nivel.id} nivel={nivel} todos={todos} quemJoga={jogador.id} />
          ))
        ) : (
          <p className="sem-tempos">{TEXTOS.tempos.vazio(tamanho)}</p>
        )}
      </div>
    </main>
  );
}

interface PropriedadesDoNivel {
  readonly nivel: Nivel;
  readonly todos: readonly ProgressoDoJogador[];
  /** O identificador de quem está jogando. */
  readonly quemJoga: string;
}

function TemposDoNivel({ nivel, todos, quemJoga }: PropriedadesDoNivel) {
  const tempos = classificar(todos, nivel);
  return (
    <section className="tempos-do-nivel">
      <h2>
        {nomeDoNivel(nivel)}
        <span className="apagado">
          {tempos.length > 0 ? nivel.colecao.nome : TEXTOS.tempos.semTempo}
        </span>
      </h2>
      {tempos.length > 0 && (
        <ol>
          {tempos.map(({ jogador, tempo }, indice) => (
            <li key={jogador.id} data-jogando={jogador.id === quemJoga}>
              <span className="apagado">{indice + 1}</span>
              <span className="apelido">{jogador.apelido}</span>
              <span className="tempo">{formatarTempo(tempo)}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
