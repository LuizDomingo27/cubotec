import type { ReactNode } from 'react';
import { niveisDoTamanho, proximosNiveis, type Nivel } from '../../domain/niveis';
import type { Resultado } from '../../domain/progresso';
import type { Sons } from '../../services/sons';
import {
  IconeAvancar,
  IconeContinuar,
  IconeDesfazer,
  IconeDica,
  IconeEmbaralhar,
  IconeMudo,
  IconePausar,
  IconeSom,
  IconeVoltar,
} from '../componentes/Icones';
import { formatarTempo } from '../formatarTempo';
import { enderecoDoNivel, enderecoDosNiveis, seguirSemEmpilhar } from '../rota';
import { avisoDaPartida, nomeDoDestino, nomeDoNivel, nomeDoTamanho, TEXTOS } from '../textos';
import type { ControleDaPartida, Vista } from './controleDaPartida';
import { Cronometro } from './Cronometro';
import { useAtalhos } from './useAtalhos';
import { usePartida } from './usePartida';
import './jogo.css';

interface Propriedades {
  readonly nivel: Nivel;
  /** Em milissegundos, ou nulo se o jogador ainda não tem recorde neste nível. */
  readonly recorde: number | null;
  readonly aoVencer: (resultado: Resultado) => boolean;
  readonly sons: Sons;
  readonly mudo: boolean;
  readonly aoAlternarSom: () => void;
}

export function TelaDeJogo(propriedades: Propriedades): ReactNode {
  const { nivel, recorde, aoVencer, sons, mudo, aoAlternarSom } = propriedades;
  const { lugarDoCubo, controle, vista } = usePartida(nivel, aoVencer, sons);
  useAtalhos(controle);
  const { etapa } = vista;

  return (
    <main className="tela-de-jogo" data-etapa={etapa}>
      <header className="topo">
        <a className="voltar" href={enderecoDosNiveis(nivel.tamanho)}>
          <IconeVoltar />
          {TEXTOS.partida.voltar}
        </a>
        <div className="titulo-do-jogo">
          <h1>
            <span className="apagado">{nomeDoTamanho(nivel.tamanho)}</span> {nomeDoNivel(nivel)}
          </h1>
          <Regua nivel={nivel} />
        </div>
        <div className="fim-do-topo">
          {etapa === 'jogando' && (
            <button
              type="button"
              className="botao-de-icone"
              aria-label={TEXTOS.partida.pausar}
              onClick={() => controle.pausar()}
            >
              <IconePausar />
            </button>
          )}
          <button
            type="button"
            className="botao-de-icone"
            aria-label={mudo ? TEXTOS.partida.ligarSom : TEXTOS.partida.silenciar}
            onClick={aoAlternarSom}
          >
            {mudo ? <IconeMudo /> : <IconeSom />}
          </button>
        </div>
      </header>

      <div className="palco">
        <div
          className="cubo"
          ref={lugarDoCubo}
          role="img"
          aria-label={TEXTOS.partida.cubo(nivel)}
        />
        {etapa === 'pausada' && (
          <div className="pausa">
            <button
              type="button"
              className="botao principal"
              autoFocus
              onClick={() => controle.continuar()}
            >
              <IconeContinuar />
              {TEXTOS.partida.continuar}
            </button>
          </div>
        )}
      </div>

      <section className="painel">
        <div className="marcador">
          <Cronometro controle={controle} contando={etapa === 'jogando'} />
          <dl className="medidas">
            <div>
              <dt>{TEXTOS.partida.giros}</dt>
              <dd>{vista.giros}</dd>
            </div>
            <div>
              <dt>{TEXTOS.partida.recorde}</dt>
              <dd>{recorde === null ? TEXTOS.partida.semRecorde : formatarTempo(recorde)}</dd>
            </div>
          </dl>
        </div>
        <p className="aviso" role="status">
          {avisoDaPartida(vista)}
        </p>
        {etapa === 'montada' ? (
          <ComandosDaVitoria nivel={nivel} controle={controle} />
        ) : (
          <ComandosDaPartida vista={vista} controle={controle} />
        )}
        <Teclado tamanho={nivel.tamanho} />
      </section>
    </main>
  );
}

function Regua({ nivel }: { readonly nivel: Nivel }) {
  return (
    <span className="regua" role="img" aria-label={TEXTOS.partida.regua(nivel)}>
      {niveisDoTamanho(nivel.tamanho).map(({ id, numero }) => (
        <i key={id} data-estado={estadoDoTraco(numero, nivel.numero)} />
      ))}
    </span>
  );
}

function estadoDoTraco(numero: number, atual: number): 'antes' | 'atual' | 'depois' {
  if (numero === atual) return 'atual';
  return numero < atual ? 'antes' : 'depois';
}

function Teclado({ tamanho }: { readonly tamanho: number }) {
  return (
    <section className="teclado">
      <h2>{TEXTOS.partida.teclado}</h2>
      <dl>
        {TEXTOS.partida.atalhos(tamanho).map(({ teclas, efeito }) => (
          <div key={efeito}>
            <dt>
              {teclas.map((tecla) => (
                <kbd key={tecla}>{tecla}</kbd>
              ))}
            </dt>
            <dd>{efeito}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

interface PropriedadesDosComandos {
  readonly vista: Vista;
  readonly controle: ControleDaPartida;
}

function ComandosDaPartida({ vista, controle }: PropriedadesDosComandos) {
  const emJogo = vista.etapa === 'pronta' || vista.etapa === 'jogando';
  return (
    <div className="comandos">
      <button
        type="button"
        className="botao"
        disabled={!vista.podeDesfazer}
        onClick={() => controle.desfazer()}
      >
        <IconeDesfazer />
        {TEXTOS.partida.desfazer}
      </button>
      <button
        type="button"
        className="botao"
        disabled={!emJogo}
        onClick={() => controle.pedirDica()}
      >
        <IconeDica />
        {TEXTOS.partida.dica}
      </button>
      <button
        type="button"
        className="botao"
        disabled={!emJogo}
        onClick={() => controle.embaralhar()}
      >
        <IconeEmbaralhar />
        {TEXTOS.partida.reiniciar}
      </button>
    </div>
  );
}

interface PropriedadesDaVitoria {
  readonly nivel: Nivel;
  readonly controle: ControleDaPartida;
}

function ComandosDaVitoria({ nivel, controle }: PropriedadesDaVitoria) {
  const proximos = proximosNiveis(nivel);
  return (
    <div className="comandos vitoria" data-destinos={proximos.length}>
      <button type="button" className="botao" onClick={() => controle.embaralhar()}>
        <IconeEmbaralhar />
        {TEXTOS.partida.deNovo}
      </button>
      {proximos.map((destino, indice) => (
        <a
          key={destino.id}
          // Quando há dois caminhos, o Mestre é o opcional, e o último é o principal.
          className={indice === proximos.length - 1 ? 'botao principal' : 'botao'}
          href={enderecoDoNivel(destino)}
          // O voltar do navegador leva à lista, e não ao nível que acabou de ser montado.
          onClick={seguirSemEmpilhar}
        >
          {nomeDoDestino(nivel, destino)}
          {indice === proximos.length - 1 && <IconeAvancar />}
        </a>
      ))}
      {proximos.length === 0 && (
        <a className="botao principal" href={enderecoDosNiveis(nivel.tamanho)}>
          {TEXTOS.partida.verNiveis}
        </a>
      )}
    </div>
  );
}
