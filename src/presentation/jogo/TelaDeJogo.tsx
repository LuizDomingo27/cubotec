import type { ReactNode } from 'react';
import { NIVEIS, proximoNivel, type Nivel } from '../../domain/niveis';
import type { Resultado } from '../../domain/progresso';
import type { Tema } from '../../domain/temas';
import type { ContatoComORanking } from '../../services/participacaoNoRanking';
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
import { enderecoDaPartida, enderecoDosNiveis, seguirSemEmpilhar } from '../rota';
import { avisoDaPartida, nomeDoNivel, nomeDoTamanho, TEXTOS } from '../textos';
import type { ControleDaPartida, Vista } from './controleDaPartida';
import { Cronometro } from './Cronometro';
import { EnvioAoRanking } from './EnvioAoRanking';
import { useAtalhos } from './useAtalhos';
import { usePartida } from './usePartida';
import './jogo.css';

interface Propriedades {
  readonly nivel: Nivel;
  readonly tema: Tema;
  /** Em milissegundos, ou nulo se o jogador ainda não tem recorde neste nível. */
  readonly recorde: number | null;
  readonly aoVencer: (resultado: Resultado) => boolean;
  /** Nulo para quem não participa do ranking. Não muda enquanto a tela está aberta. */
  readonly ranking: ContatoComORanking | null;
  readonly sons: Sons;
  readonly mudo: boolean;
  readonly aoAlternarSom: () => void;
}

export function TelaDeJogo(propriedades: Propriedades): ReactNode {
  const { nivel, tema, recorde, aoVencer, ranking, sons, mudo, aoAlternarSom } = propriedades;
  const pedirOficial = ranking && ranking.pedirOficial;
  const partida = usePartida({ nivel, tema, aoVencer, pedirOficial, sons });
  const { lugarDoCubo, controle, vista } = partida;
  useAtalhos(controle);
  const { etapa } = vista;

  return (
    <main className="tela-de-jogo" data-etapa={etapa}>
      <header className="capsula">
        <a
          className="botao-redondo"
          href={enderecoDosNiveis(nivel)}
          aria-label={TEXTOS.partida.voltar}
        >
          <IconeVoltar />
        </a>
        <div className="titulo-do-jogo">
          <h1>
            <span className="apagado">{nomeDoNivel(nivel)}</span> {nomeDoTamanho(nivel)}
          </h1>
          <Regua nivel={nivel} />
        </div>
        <div className="fim-da-capsula">
          {etapa === 'jogando' && (
            <button
              type="button"
              className="botao-redondo"
              aria-label={TEXTOS.partida.pausar}
              onClick={() => controle.pausar()}
            >
              <IconePausar />
            </button>
          )}
          <button
            type="button"
            className="botao-redondo"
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
          aria-label={TEXTOS.partida.cubo(nivel, tema)}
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
        <div className="miolo marcador">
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
        <div className="aviso">
          <p role="status">{avisoDaPartida(vista)}</p>
          {ranking && vista.vitoria && (
            <EnvioAoRanking vitoria={vista.vitoria} aoEnviar={ranking.enviar} />
          )}
        </div>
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
      {NIVEIS.map(({ id, numero }) => (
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
    <section className="miolo teclado">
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
  const { partida } = TEXTOS;
  const emJogo = vista.etapa === 'pronta' || vista.etapa === 'jogando';
  return (
    <div className="comandos">
      <Acao
        nome={partida.desfazer}
        icone={<IconeDesfazer />}
        desligada={!vista.podeDesfazer}
        aoTocar={() => controle.desfazer()}
      />
      <Acao
        nome={partida.dica}
        icone={<IconeDica />}
        desligada={!emJogo}
        aoTocar={() => controle.pedirDica()}
      />
      <Acao
        nome={partida.reiniciar}
        icone={<IconeEmbaralhar />}
        desligada={!emJogo}
        aoTocar={() => controle.recomecar()}
      />
    </div>
  );
}

interface PropriedadesDaAcao {
  readonly nome: string;
  readonly icone: ReactNode;
  readonly desligada: boolean;
  readonly aoTocar: () => void;
}

/** Um disco com o nome embaixo. */
function Acao({ nome, icone, desligada, aoTocar }: PropriedadesDaAcao) {
  return (
    <button type="button" className="acao" disabled={desligada} onClick={aoTocar}>
      <span className="disco">{icone}</span>
      {nome}
    </button>
  );
}

interface PropriedadesDaVitoria {
  readonly nivel: Nivel;
  readonly controle: ControleDaPartida;
}

/** Os dois caminhos não empilham: voltar leva aos níveis, e não à partida que terminou. */
function ComandosDaVitoria({ nivel, controle }: PropriedadesDaVitoria) {
  const proximo = proximoNivel(nivel);
  return (
    <div className="comandos vitoria">
      <button type="button" className="botao" onClick={() => controle.recomecar()}>
        <IconeEmbaralhar />
        {TEXTOS.partida.deNovo}
      </button>
      {proximo ? (
        <a
          className="botao principal"
          href={enderecoDaPartida(proximo)}
          onClick={seguirSemEmpilhar}
        >
          {TEXTOS.partida.proximo(proximo)}
          <IconeAvancar />
        </a>
      ) : (
        <a className="botao principal" href={enderecoDosNiveis(nivel)} onClick={seguirSemEmpilhar}>
          {TEXTOS.partida.verNiveis}
        </a>
      )}
    </div>
  );
}
