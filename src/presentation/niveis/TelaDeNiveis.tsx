import { useEffect, useRef, type ReactNode, type Ref } from 'react';
import { NIVEIS, type Nivel } from '../../domain/niveis';
import {
  nivelSugerido,
  situacaoDoNivel,
  type Progresso,
  type Situacao,
} from '../../domain/progresso';
import type { Tema } from '../../domain/temas';
import type { EstadoDosJogadores } from '../../services/servicoDeJogadores';
import { IconeContinuar, IconeFechado, IconeMontado } from '../componentes/Icones';
import { Pagina } from '../componentes/Pagina';
import { CuboDesenhado } from '../desenho/CuboDesenhado';
import { enderecoDaPartida, enderecoDosNiveis, seguirSemEmpilhar } from '../rota';
import { fraseDaSituacao, nomeDoNivel, nomeDoTamanho, sinalDaSituacao, TEXTOS } from '../textos';
import { EscolhaDeTema } from './EscolhaDeTema';
import './niveis.css';

interface Propriedades {
  readonly estado: EstadoDosJogadores;
  /** Nulo abre no nível em que o jogador está. */
  readonly nivel: Nivel | null;
  readonly tema: Tema;
  readonly aoEscolherTema: (tema: Tema) => void;
  readonly convite: ReactNode;
}

/** O nível escolhido em um quadro e, no corpo da página, os outros níveis e o tema. */
export function TelaDeNiveis(propriedades: Propriedades): ReactNode {
  const { estado, nivel, tema, aoEscolherTema, convite } = propriedades;
  const { jogador, progresso, guardando } = estado;
  const escolhido = nivel ?? nivelSugerido(progresso);
  return (
    <Pagina
      tela="niveis"
      jogador={jogador}
      rodape={TEXTOS.semLigacao}
      lado={
        <>
          {!guardando && (
            <p className="alerta" role="status">
              {TEXTOS.niveis.semGuardar}
            </p>
          )}
          <Ficha key={escolhido.id} nivel={escolhido} tema={tema} progresso={progresso} />
        </>
      }
    >
      <section className="grupo">
        <div className="titulo-do-grupo">
          <h2>{TEXTOS.niveis.titulo}</h2>
          <p className="quem-montou">
            <span className="apelido">{jogador.apelido}</span>{' '}
            <span>{TEXTOS.niveis.montou(progresso.size)}</span>
          </p>
        </div>
        <nav className="lista lista-de-niveis" aria-label={TEXTOS.niveis.titulo}>
          {NIVEIS.map((cada) => (
            <CartaoDoNivel
              key={cada.id}
              nivel={cada}
              tema={tema}
              progresso={progresso}
              escolhido={cada.id === escolhido.id}
            />
          ))}
        </nav>
      </section>
      <EscolhaDeTema tema={tema} aoEscolher={aoEscolherTema} />
      {convite}
    </Pagina>
  );
}

interface PropriedadesDoNivel {
  readonly nivel: Nivel;
  readonly tema: Tema;
  readonly progresso: Progresso;
}

function CartaoDoNivel({
  nivel,
  tema,
  progresso,
  escolhido,
}: PropriedadesDoNivel & { readonly escolhido: boolean }) {
  const situacao = situacaoDoNivel(progresso, nivel);
  const { estado } = situacao;
  return (
    <a
      className="opcao cartao"
      href={enderecoDosNiveis(nivel)}
      aria-current={escolhido ? 'page' : undefined}
      data-estado={estado}
      // Passear pelos níveis não enche o histórico: voltar sai da tela.
      onClick={seguirSemEmpilhar}
    >
      <span className="topo-do-cartao">
        <span className="emblema">
          <CuboDesenhado nivel={nivel} tema={tema} montado={estado === 'montado'} />
        </span>
        <span className="nome-do-cartao">
          <strong>{nomeDoTamanho(nivel)}</strong>
          {nomeDoNivel(nivel)}
        </span>
      </span>
      <span className="miolo medida-do-nivel">
        <span className="pecas">{TEXTOS.niveis.pecas(nivel)}</span>
        <span className="sinal-do-nivel">
          <IconeDoEstado estado={estado} />
          {sinalDaSituacao(situacao)}
        </span>
      </span>
    </a>
  );
}

/** O nível escolhido, a um toque de jogar ou, se estiver fechado, de ir para o que falta. */
function Ficha({ nivel, tema, progresso }: PropriedadesDoNivel) {
  const situacao = situacaoDoNivel(progresso, nivel);
  const { estado } = situacao;
  const botao = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    // Na tela pequena, os níveis ficam embaixo da ficha: a escolha traz o botão de volta à vista.
    botao.current?.scrollIntoView({ block: 'nearest' });
  }, []);
  return (
    <section className="quadro ficha" data-estado={estado}>
      <span className="situacao">
        <IconeDoEstado estado={estado} />
        {fraseDaSituacao(nivel, situacao)}
      </span>
      <CuboDesenhado nivel={nivel} tema={tema} montado={estado === 'montado'} comSimbolos />
      <div className="nome-do-nivel">
        <h1>
          <span className="apagado">{nomeDoNivel(nivel)}</span> {nomeDoTamanho(nivel)}
        </h1>
        <p>
          {estado === 'fechado'
            ? TEXTOS.niveis.comoAbrir(situacao.chave)
            : TEXTOS.niveis.embaralhado(nivel)}
        </p>
      </div>
      {estado === 'fechado' ? (
        <IrParaOQueFalta destino={nivelSugerido(progresso)} ref={botao} />
      ) : (
        <Jogar nivel={nivel} ref={botao} />
      )}
    </section>
  );
}

function IconeDoEstado({ estado }: { readonly estado: Situacao['estado'] }) {
  switch (estado) {
    case 'montado':
      return <IconeMontado />;
    case 'fechado':
      return <IconeFechado />;
    case 'aberto':
      return null;
  }
}

interface PropriedadesDoBotao {
  readonly ref: Ref<HTMLAnchorElement>;
}

function Jogar({ nivel, ref }: PropriedadesDoBotao & { readonly nivel: Nivel }) {
  return (
    <a
      ref={ref}
      className="botao principal"
      href={enderecoDaPartida(nivel)}
      aria-label={TEXTOS.niveis.jogarQual(nivel)}
    >
      <IconeContinuar />
      {TEXTOS.niveis.jogar}
    </a>
  );
}

function IrParaOQueFalta({ destino, ref }: PropriedadesDoBotao & { readonly destino: Nivel }) {
  return (
    <a ref={ref} className="botao" href={enderecoDosNiveis(destino)} onClick={seguirSemEmpilhar}>
      {TEXTOS.niveis.irPara(destino)}
    </a>
  );
}
