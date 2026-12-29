import type { ReactNode } from 'react';
import { NIVEIS, type Nivel } from '../../domain/niveis';
import { nivelSugerido, situacaoDoNivel, type Progresso } from '../../domain/progresso';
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

/** Os níveis em cima e, embaixo, o escolhido: o cubo, o tema e o botão de jogar. */
export function TelaDeNiveis(propriedades: Propriedades): ReactNode {
  const { estado, nivel, tema, aoEscolherTema, convite } = propriedades;
  const { jogador, progresso, guardando } = estado;
  const escolhido = nivel ?? nivelSugerido(progresso);
  return (
    <Pagina tela="niveis" jogador={jogador} rodape={TEXTOS.semLigacao}>
      {!guardando && (
        <p className="alerta" role="status">
          {TEXTOS.niveis.semGuardar}
        </p>
      )}
      <nav className="lista-de-niveis" aria-label={TEXTOS.niveis.titulo}>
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
      <section className="nivel-escolhido">
        <Ficha key={escolhido.id} nivel={escolhido} tema={tema} progresso={progresso} />
        <EscolhaDeTema tema={tema} aoEscolher={aoEscolherTema} />
      </section>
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
      <CuboDesenhado nivel={nivel} tema={tema} montado={estado === 'montado'} />
      <span className="numero">{nomeDoNivel(nivel)}</span>
      <strong>{nomeDoTamanho(nivel)}</strong>
      <span className="sinal-do-nivel">
        {estado === 'montado' && <IconeMontado />}
        {estado === 'fechado' && <IconeFechado />}
        {sinalDaSituacao(situacao)}
      </span>
    </a>
  );
}

/** O nível escolhido, a um toque de jogar ou, se estiver fechado, de ir para o que falta. */
function Ficha({ nivel, tema, progresso }: PropriedadesDoNivel) {
  const situacao = situacaoDoNivel(progresso, nivel);
  const { estado } = situacao;
  return (
    <div className="ficha" data-estado={estado}>
      <div className="nome-do-nivel">
        <p className="apagado">{fraseDaSituacao(nivel, situacao)}</p>
        <h1>
          <span className="apagado">{nomeDoNivel(nivel)}</span> {nomeDoTamanho(nivel)}
        </h1>
        <p>
          {estado === 'fechado'
            ? TEXTOS.niveis.comoAbrir(situacao.chave)
            : TEXTOS.niveis.embaralhado(nivel)}
        </p>
      </div>
      <CuboDesenhado nivel={nivel} tema={tema} montado={estado === 'montado'} comSimbolos />
      {estado === 'fechado' ? (
        <IrParaOQueFalta destino={nivelSugerido(progresso)} />
      ) : (
        <Jogar nivel={nivel} />
      )}
    </div>
  );
}

function Jogar({ nivel }: { readonly nivel: Nivel }) {
  return (
    <a
      className="botao principal"
      href={enderecoDaPartida(nivel)}
      aria-label={TEXTOS.niveis.jogarQual(nivel)}
    >
      <IconeContinuar />
      {TEXTOS.niveis.jogar}
    </a>
  );
}

function IrParaOQueFalta({ destino }: { readonly destino: Nivel }) {
  return (
    <a className="botao" href={enderecoDosNiveis(destino)} onClick={seguirSemEmpilhar}>
      {TEXTOS.niveis.irPara(destino)}
    </a>
  );
}
