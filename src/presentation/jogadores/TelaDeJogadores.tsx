import { useState, useSyncExternalStore, type ReactNode } from 'react';
import { MAXIMO_DE_JOGADORES } from '../../domain/jogadores';
import type { ParticipacaoNoRanking } from '../../services/participacaoNoRanking';
import type { EstadoDosJogadores, ServicoDeJogadores } from '../../services/servicoDeJogadores';
import { Pagina } from '../componentes/Pagina';
import { QuadroDoJogador } from '../componentes/QuadroDoJogador';
import { enderecoDosNiveis, trocarPara } from '../rota';
import { TEXTOS } from '../textos';
import { FormularioDeApelido } from './FormularioDeApelido';
import { LinhaDoJogador } from './LinhaDoJogador';
import './jogadores.css';

interface Propriedades {
  readonly servico: ServicoDeJogadores;
  readonly estado: EstadoDosJogadores;
  readonly ranking: ParticipacaoNoRanking;
}

/** Quem joga neste aparelho: trocar, entrar, mudar o apelido e sair. */
export function TelaDeJogadores({ servico, estado, ranking }: Propriedades): ReactNode {
  const { jogador } = estado;
  const todos = servico.progressoDeTodos();
  const participantes = useSyncExternalStore(ranking.assinar, ranking.ver);
  const [editado, setEditado] = useState<string | null>(null);

  const jogarComo = (id: string) => {
    servico.escolher(id);
    trocarPara(enderecoDosNiveis());
  };
  const entrar = (apelido: string) => {
    const recusa = servico.adicionar(apelido);
    if (!recusa) trocarPara(enderecoDosNiveis());
    return recusa;
  };
  const remover = (id: string) => {
    // Primeiro o ranking: sem o jogador na lista, ninguém mais pediria para sair por ele.
    ranking.sair(id).catch(reportError);
    servico.remover(id);
  };

  return (
    <Pagina
      tela="jogadores"
      jogador={jogador}
      lado={
        <>
          <div className="cabeca-da-pagina">
            <h1>{TEXTOS.jogadores.titulo}</h1>
            <p className="apagado">{TEXTOS.jogadores.explicacao}</p>
          </div>
          <QuadroDoJogador estado={estado} />
        </>
      }
    >
      <ul className="lista lista-de-jogadores" aria-label={TEXTOS.jogadores.lista}>
        {todos.map(({ jogador: cada, progresso }) => (
          <LinhaDoJogador
            key={cada.id}
            jogador={cada}
            progresso={progresso}
            jogando={cada.id === jogador.id}
            editando={cada.id === editado}
            participa={participantes.has(cada.id)}
            aoAlternarEdicao={() => setEditado(cada.id === editado ? null : cada.id)}
            aoEscolher={() => jogarComo(cada.id)}
            aoRenomear={(apelido) => servico.renomear(cada.id, apelido)}
            // O aparelho sempre tem pelo menos um jogador.
            aoRemover={todos.length > 1 ? () => remover(cada.id) : null}
          />
        ))}
      </ul>
      <section className="cartao novo-jogador">
        {todos.length < MAXIMO_DE_JOGADORES ? (
          <FormularioDeApelido
            rotulo={TEXTOS.jogadores.novo}
            acao={TEXTOS.jogadores.entrar}
            aoEnviar={entrar}
          />
        ) : (
          <p>{TEXTOS.jogadores.recusas.cheio}</p>
        )}
      </section>
    </Pagina>
  );
}
