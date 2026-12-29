import type { ReactNode } from 'react';
import { niveisDoTamanho, nivelQueLibera, type Nivel } from '../../domain/niveis';
import { estaLiberado, nivelSugerido, type Progresso } from '../../domain/progresso';
import type { EstadoDosJogadores } from '../../services/servicoDeJogadores';
import { AbasDeTamanho } from '../componentes/AbasDeTamanho';
import { IconeContinuar, IconeFechado, IconeMontado } from '../componentes/Icones';
import { Montados } from '../componentes/Montados';
import { Pagina } from '../componentes/Pagina';
import { CuboDesenhado } from '../desenho/CuboDesenhado';
import { formatarTempo } from '../formatarTempo';
import { enderecoDoNivel, enderecoDosNiveis } from '../rota';
import { nomeDoNivel, nomeDoTamanho, TEXTOS } from '../textos';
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
    <Pagina tela="niveis" jogador={jogador} tamanho={aberto} rodape={TEXTOS.semLigacao}>
      {!guardando && (
        <p className="alerta" role="status">
          {TEXTOS.niveis.semGuardar}
        </p>
      )}
      <Chamada nivel={sugerido} progresso={progresso} />
      {convite}
      <section className="niveis">
        <div className="cabeca-da-secao">
          <h2>{TEXTOS.niveis.titulo}</h2>
          <AbasDeTamanho tamanho={aberto} progresso={progresso} enderecoDe={enderecoDosNiveis} />
        </div>
        <ListaDeNiveis key={aberto} tamanho={aberto} progresso={progresso} sugerido={sugerido} />
      </section>
    </Pagina>
  );
}

interface PropriedadesDaChamada {
  readonly nivel: Nivel;
  readonly progresso: Progresso;
}

/** O nível em que o jogador está, a um toque de jogar. */
function Chamada({ nivel, progresso }: PropriedadesDaChamada) {
  const { colecao, tamanho } = nivel;
  return (
    <section className="chamada">
      <div className="nivel-da-chamada">
        <p className="apagado">{TEXTOS.niveis.chamada(progresso)}</p>
        <h1>
          <span className="apagado">{nomeDoTamanho(tamanho)}</span> {nomeDoNivel(nivel)}
        </h1>
        <p>
          {colecao.nome}, {TEXTOS.niveis.embaralhado(nivel)}
        </p>
      </div>
      <CuboDesenhado nivel={nivel} montado={progresso.has(nivel.id)} comSimbolos />
      <a
        className="botao principal"
        href={enderecoDoNivel(nivel)}
        aria-label={TEXTOS.niveis.jogarQual(nivel)}
      >
        <IconeContinuar />
        {TEXTOS.niveis.jogar}
      </a>
      <div className="andamento">
        <span className="apagado">{TEXTOS.niveis.montados}</span>
        <Montados progresso={progresso} />
      </div>
    </section>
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
      {chave && (
        <p className="aviso-de-fechado">
          <IconeFechado />
          {TEXTOS.niveis.fechados(tamanho, chave)}
        </p>
      )}
      <ol className="lista-de-niveis" aria-label={TEXTOS.niveis.lista(tamanho)}>
        {niveis.map((nivel) => (
          <li key={nivel.id} data-estado={estadoDoNivel(progresso, nivel, sugerido)}>
            <CartaoDoNivel nivel={nivel} progresso={progresso} />
          </li>
        ))}
      </ol>
    </div>
  );
}

interface PropriedadesDoCartao {
  readonly nivel: Nivel;
  readonly progresso: Progresso;
}

function CartaoDoNivel({ nivel, progresso }: PropriedadesDoCartao) {
  const montado = progresso.has(nivel.id);
  const liberado = estaLiberado(progresso, nivel);
  const conteudo = (
    <>
      <span className="numero">{nomeDoNivel(nivel)}</span>
      <span className="sinal-do-nivel">
        {montado && <IconeMontado />}
        {!liberado && <IconeFechado />}
      </span>
      <CuboDesenhado nivel={nivel} montado={montado} />
      <strong>{nivel.colecao.nome}</strong>
      <span className="giros">{TEXTOS.niveis.embaralhado(nivel)}</span>
      <span className="tempo">{tempoDoCartao(nivel, progresso)}</span>
    </>
  );
  if (!liberado) return <div className="cartao">{conteudo}</div>;
  return (
    <a className="cartao" href={enderecoDoNivel(nivel)}>
      {conteudo}
    </a>
  );
}

function tempoDoCartao(nivel: Nivel, progresso: Progresso): string {
  if (!estaLiberado(progresso, nivel)) return TEXTOS.niveis.fechado;
  const recorde = progresso.get(nivel.id);
  if (recorde === undefined) return TEXTOS.niveis.jogar;
  return recorde === null ? TEXTOS.niveis.comDica : formatarTempo(recorde);
}

function estadoDoNivel(progresso: Progresso, nivel: Nivel, sugerido: Nivel) {
  if (nivel === sugerido) return 'atual';
  if (progresso.has(nivel.id)) return 'feito';
  return estaLiberado(progresso, nivel) ? 'aberto' : 'fechado';
}
