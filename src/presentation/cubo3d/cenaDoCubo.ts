import { Vector2 } from 'three';
import type { Colecao } from '../../domain/colecoes';
import {
  camadaDaPeca,
  criarCubo,
  girar,
  posicaoDaPeca,
  type Cubo,
  type Face,
  type Giro,
} from '../../domain/cubo';
import type { CuboNaTela } from '../jogo/controleDaPartida';
import { acharPecasTortas, Alinhamento } from './alinhamento';
import { MOLA_DA_DICA, MOLA_DO_GIRO } from './aparencia';
import {
  acabouDeEncaixar,
  aindaDaParaSegurar,
  giroFeito,
  quartoMaisProximo,
  QUARTO_DE_VOLTA,
  type CamadaEmGiro,
} from './camadaEmGiro';
import { Endireitamento } from './endireitamento';
import { MiraDoCubo, type Toque } from './miraDoCubo';
import { criarModeloDoCubo, type ModeloDoCubo } from './modeloDoCubo';
import { avancarMola } from './mola';
import { eixoDoLado, rotacao, rotacaoDaPeca } from './orientacao';
import { Palco3d } from './palco3d';
import { RastroDoDedo } from './rastroDoDedo';
import { RitmoDosQuadros } from './ritmoDosQuadros';

const PIXELS_PARA_DECIDIR = 7;
const RADIANOS_POR_PIXEL = 0.009;
const ATRITO_DA_VIRADA = 5;
/** Uma mola sem balanço assenta em cerca de 1,4 vez a resposta dela. */
const RESPOSTA_POR_SEGUNDO = 0.7;
const ANGULO_DA_DICA = 0.45;
const VISTA_INICIAL = rotacao('x', 0.52).multiply(rotacao('y', -0.68));

type Gesto =
  | { readonly tipo: 'virar'; anterior: Vector2 }
  | { readonly tipo: 'decidir'; readonly inicio: Vector2; readonly toque: Toque }
  | {
      readonly tipo: 'girar';
      readonly inicio: Vector2;
      readonly direcao: Vector2;
      readonly anguloInicial: number;
    };

/** Um movimento pedido pelo jogo ou pelo teclado, sem o dedo na camada. */
interface MovimentoDaCamada extends Pick<
  CamadaEmGiro,
  'eixo' | 'camada' | 'mola' | 'avisaEncaixe' | 'aoParar'
> {
  /** Os ângulos por onde a camada passa, em ordem. */
  readonly alvos: readonly number[];
}

interface OpcoesDaCena {
  readonly elemento: HTMLElement;
  readonly tamanho: number;
  readonly colecao: Colecao;
  /** O jogador começou a mover uma camada. */
  readonly aoComecarGiro: () => void;
  /** A camada movida pelo jogador parou. O giro é nulo quando ela voltou ao lugar. */
  readonly aoGirar: (giro: Giro | null) => void;
  /** Uma camada chegou ao novo lugar. Não vale para o embaralhamento nem para a dica. */
  readonly aoEncaixar: () => void;
}

/** O cubo desenhado: move as camadas, entende os gestos e avisa os giros do jogador. */
export class CenaDoCubo implements CuboNaTela {
  podeGirar = false;

  private cubo: Cubo;
  private readonly modelo: ModeloDoCubo;
  private readonly palco: Palco3d;
  private readonly mira: MiraDoCubo;
  private readonly rastro = new RastroDoDedo();
  private readonly ritmo = new RitmoDosQuadros();
  private readonly escuta = new AbortController();
  private readonly menosMovimento = matchMedia('(prefers-reduced-motion: reduce)');

  private emGiro: CamadaEmGiro | null = null;
  private vitoria: Endireitamento | null = null;
  private alinhamento: Alinhamento | null = null;
  private endireitarAoSoltar = false;
  private gesto: Gesto | null = null;
  private dedo: number | null = null;
  private readonly inercia = new Vector2();
  private quadroPedido = 0;

  /** Lança erro se o navegador não oferecer WebGL. */
  constructor(private readonly opcoes: OpcoesDaCena) {
    this.cubo = criarCubo(opcoes.tamanho);
    this.modelo = criarModeloDoCubo(this.cubo, opcoes.colecao);
    this.modelo.grupo.quaternion.copy(VISTA_INICIAL);
    this.posicionarPecas();
    this.modelo.atualizar();
    this.palco = new Palco3d(opcoes.elemento, this.modelo.grupo);
    this.mira = new MiraDoCubo(this.modelo, this.palco);
    this.ouvirGestos();
  }

  assentar(): void {
    this.gesto = null;
    this.concluirGiro();
  }

  remontar(): void {
    this.assentar();
    this.vitoria = null;
    this.alinhamento = null;
    this.endireitarAoSoltar = false;
    this.modelo.acender(() => false);
    this.cubo = criarCubo(this.opcoes.tamanho);
    this.posicionarPecas();
    this.pedirQuadro();
  }

  /** Gira por comando do jogo, sem avisar `aoGirar`. */
  girar(giro: Giro, segundos?: number): Promise<void> {
    this.concluirGiro();
    this.modelo.acender(() => false);
    const mola = segundos
      ? { ...MOLA_DO_GIRO, resposta: segundos * RESPOSTA_POR_SEGUNDO }
      : MOLA_DO_GIRO;
    const girando = new Promise<void>((resolver) => {
      this.mover({
        ...giro,
        mola,
        alvos: [giro.quartos * QUARTO_DE_VOLTA],
        // Só o embaralhamento tem ritmo próprio, e com som viraria uma metralhadora.
        avisaEncaixe: segundos === undefined,
        aoParar: () => resolver(),
      });
    });
    if (segundos === 0) this.concluirGiro();
    return girando;
  }

  /** Acende a camada e a balança duas vezes no sentido do giro. */
  indicar(giro: Giro): void {
    this.concluirGiro();
    this.modelo.acender((indice) => {
      const peca = this.cubo.pecas[indice];
      return peca !== undefined && camadaDaPeca(this.cubo, peca, giro.eixo) === giro.camada;
    });
    const inclinada = Math.sign(giro.quartos) * ANGULO_DA_DICA;
    this.mover({
      ...giro,
      mola: MOLA_DA_DICA,
      alvos: [inclinada, 0, inclinada, 0],
      avisaEncaixe: false,
      aoParar: () => undefined,
    });
    if (!this.menosMovimento.matches || !this.emGiro) return;
    // Sem balanço, a camada fica inclinada até o próximo toque.
    this.emGiro.angulo = inclinada;
    this.emGiro.alvo = null;
    this.posicionarPecas();
  }

  /** Endireita os símbolos com uma volta completa do cubo. */
  comemorar(): void {
    const primeira = this.cubo.pecas[0];
    if (!primeira) return;
    const tortas = acharPecasTortas(this.cubo);
    // Montado, o cubo pode estar virado por inteiro: passa a virada para o grupo.
    this.modelo.grupo.quaternion.multiply(rotacaoDaPeca(primeira));
    this.cubo = criarCubo(this.opcoes.tamanho);
    this.posicionarPecas();
    this.alinhamento = new Alinhamento(tortas, this.modelo.pecas);
    this.endireitar(1);
  }

  /** Gira pelo teclado a camada do lado pedido, contando de fora para dentro a partir de 0. */
  girarFace(lado: Face, sentido: 1 | -1, profundidade: number): void {
    this.assentar();
    if (!this.podeGirar) return;
    const { eixo, sinal } = eixoDoLado(lado, this.modelo.grupo.quaternion);
    const camada = sinal > 0 ? this.cubo.tamanho - 1 - profundidade : profundidade;
    this.opcoes.aoComecarGiro();
    this.modelo.acender(() => false);
    this.mover({
      eixo,
      camada,
      mola: MOLA_DO_GIRO,
      alvos: [-sinal * sentido * QUARTO_DE_VOLTA],
      avisaEncaixe: true,
      aoParar: this.opcoes.aoGirar,
    });
  }

  /** Vira o cubo inteiro com um empurrão, em pixels por segundo. */
  empurrar(x: number, y: number): void {
    const empurrao = new Vector2(x, y);
    if (this.menosMovimento.matches) this.virar(empurrao.divideScalar(ATRITO_DA_VIRADA));
    else this.inercia.copy(empurrao);
    this.pedirQuadro();
  }

  destruir(): void {
    cancelAnimationFrame(this.quadroPedido);
    this.escuta.abort();
    this.modelo.liberar();
    this.palco.destruir();
  }

  /* ---------- quadros: só desenha quando algo se move ---------- */

  private pedirQuadro(): void {
    if (this.quadroPedido) return;
    this.ritmo.comecar(performance.now());
    this.quadroPedido = requestAnimationFrame((agora) => this.avancar(agora));
  }

  private avancar(agora: number): void {
    this.quadroPedido = 0;
    const segundos = this.ritmo.avancar(agora);
    const seguemMovendo = [
      this.avancarGiro(segundos),
      this.avancarInercia(segundos),
      this.avancarVitoria(segundos),
      this.avancarAlinhamento(segundos),
    ];
    this.modelo.atualizar();
    this.palco.desenhar();
    if (!seguemMovendo.includes(true) || this.quadroPedido) return;
    this.quadroPedido = requestAnimationFrame((proximo) => this.avancar(proximo));
  }

  private avancarGiro(segundos: number): boolean {
    const camada = this.emGiro;
    if (!camada || camada.alvo === null) return false;
    const passo = avancarMola(
      { valor: camada.angulo, velocidade: camada.velocidade },
      camada.alvo,
      camada.mola,
      segundos,
    );
    camada.angulo = passo.valor;
    camada.velocidade = passo.velocidade;
    this.avisarEncaixe(camada);
    if (!passo.parou && !this.menosMovimento.matches) {
      this.posicionarPecas();
      return true;
    }
    const proximo = camada.proximosAlvos.shift();
    if (proximo === undefined) {
      this.concluirGiro();
      return this.emGiro !== null;
    }
    camada.alvo = proximo;
    return true;
  }

  private avancarInercia(segundos: number): boolean {
    if (this.gesto?.tipo === 'virar' || this.inercia.lengthSq() < 1) return false;
    const resta = Math.exp(-ATRITO_DA_VIRADA * segundos);
    // O caminho andado enquanto o atrito freava: vale igual para quadros curtos e longos.
    this.virar(this.inercia.clone().multiplyScalar((1 - resta) / ATRITO_DA_VIRADA));
    this.inercia.multiplyScalar(resta);
    return true;
  }

  private avancarVitoria(segundos: number): boolean {
    if (!this.vitoria) return false;
    const seguiu = this.menosMovimento.matches
      ? this.vitoria.terminar()
      : this.vitoria.avancar(segundos);
    if (!seguiu) this.vitoria = null;
    return seguiu;
  }

  private avancarAlinhamento(segundos: number): boolean {
    if (!this.alinhamento) return false;
    const seguiu = this.menosMovimento.matches
      ? this.alinhamento.terminar()
      : this.alinhamento.avancar(segundos);
    if (!seguiu) this.alinhamento = null;
    return seguiu;
  }

  private endireitar(voltas: 0 | 1): void {
    this.inercia.set(0, 0);
    this.vitoria = new Endireitamento(this.modelo.grupo, VISTA_INICIAL, voltas);
    this.pedirQuadro();
  }

  /* ---------- camadas ---------- */

  private mover({ alvos: [alvo = 0, ...proximosAlvos], ...movimento }: MovimentoDaCamada): void {
    const parada = { angulo: 0, velocidade: 0, podeSegurar: false };
    this.emGiro = { ...parada, ...movimento, alvo, proximosAlvos };
    this.pedirQuadro();
  }

  /** Encerra o giro em andamento onde ele ia parar e avisa quem o pediu. */
  private concluirGiro(): void {
    const camada = this.emGiro;
    if (!camada) return;
    this.emGiro = null;
    const giro = giroFeito(camada);
    camada.angulo = camada.alvo ?? camada.angulo;
    this.avisarEncaixe(camada);
    if (giro) this.cubo = girar(this.cubo, giro);
    this.posicionarPecas();
    this.pedirQuadro();
    camada.aoParar(giro);
  }

  /** O som sai quando a camada chega, e não quando a mola termina de acalmar. */
  private avisarEncaixe(camada: CamadaEmGiro): void {
    if (!acabouDeEncaixar(camada)) return;
    camada.avisaEncaixe = false;
    this.opcoes.aoEncaixar();
  }

  private posicionarPecas(): void {
    const { emGiro } = this;
    const parcial = emGiro && rotacao(emGiro.eixo, emGiro.angulo);
    this.cubo.pecas.forEach((peca, indice) => {
      const caixa = this.modelo.pecas[indice];
      if (!caixa) return;
      const { x, y, z } = posicaoDaPeca(peca);
      caixa.position.set(x, y, z);
      caixa.quaternion.copy(rotacaoDaPeca(peca));
      if (emGiro && parcial && camadaDaPeca(this.cubo, peca, emGiro.eixo) === emGiro.camada) {
        caixa.position.applyQuaternion(parcial);
        caixa.quaternion.premultiply(parcial);
      }
    });
  }

  /* ---------- gestos ---------- */

  private ouvirGestos(): void {
    const { elemento } = this.opcoes;
    const { signal } = this.escuta;
    elemento.addEventListener('pointerdown', (evento) => this.aoTocar(evento), { signal });
    elemento.addEventListener('pointermove', (evento) => this.aoMover(evento), { signal });
    elemento.addEventListener('pointerup', (evento) => this.aoSoltar(evento), { signal });
    elemento.addEventListener('pointercancel', (evento) => this.aoSoltar(evento), { signal });
  }

  private aoTocar(evento: PointerEvent): void {
    // Um segundo dedo não rouba o gesto do primeiro.
    if (this.dedo !== null || evento.button !== 0) return;
    this.dedo = evento.pointerId;
    this.opcoes.elemento.setPointerCapture(evento.pointerId);
    const onde = new Vector2(evento.clientX, evento.clientY);
    this.rastro.recomecar(evento.timeStamp, onde);
    this.inercia.set(0, 0);
    this.gesto = this.segurarCamada(onde) ?? this.comecarGesto(onde);
    // O toque pode interromper a comemoração, mas os símbolos se endireitam depois dele.
    this.endireitarAoSoltar = this.vitoria !== null;
    this.vitoria = null;
  }

  private comecarGesto(onde: Vector2): Gesto {
    // Terminar o giro anterior muda as peças de lugar e pode até montar o cubo:
    // só depois dele dá para saber o que foi tocado.
    this.concluirGiro();
    const toque = this.podeGirar ? this.mira.achar(onde, this.cubo) : null;
    return toque ? { tipo: 'decidir', inicio: onde, toque } : { tipo: 'virar', anterior: onde };
  }

  /** Tocar a camada que ainda se move volta a segurá-la, sem salto. */
  private segurarCamada(onde: Vector2): Gesto | null {
    const camada = this.emGiro;
    if (!camada || !aindaDaParaSegurar(camada)) return null;
    const toque = this.mira.achar(onde, this.cubo);
    if (!toque || !this.mira.podeGirarEm(toque, camada.eixo)) return null;
    if (camadaDaPeca(this.cubo, toque.peca, camada.eixo) !== camada.camada) return null;
    camada.alvo = null;
    return {
      tipo: 'girar',
      inicio: onde,
      direcao: this.mira.direcaoNaTela(toque, camada.eixo),
      anguloInicial: camada.angulo,
    };
  }

  private aoMover(evento: PointerEvent): void {
    if (evento.pointerId !== this.dedo || !this.gesto) return;
    const onde = new Vector2(evento.clientX, evento.clientY);
    this.rastro.marcar(evento.timeStamp, onde);

    if (this.gesto.tipo === 'decidir') this.decidirCamada(this.gesto, onde);
    if (this.gesto.tipo === 'virar') {
      this.virar(onde.clone().sub(this.gesto.anterior));
      this.gesto.anterior = onde;
    } else if (this.gesto.tipo === 'girar' && this.emGiro) {
      const { inicio, direcao, anguloInicial } = this.gesto;
      const arrastado = onde.clone().sub(inicio);
      this.emGiro.angulo = anguloInicial + arrastado.dot(direcao) / direcao.lengthSq();
      this.posicionarPecas();
    }
    this.pedirQuadro();
  }

  private aoSoltar(evento: PointerEvent): void {
    if (evento.pointerId !== this.dedo) return;
    const velocidade = this.rastro.velocidade(evento.timeStamp);
    if (this.gesto?.tipo === 'virar' && !this.menosMovimento.matches) {
      this.inercia.copy(velocidade);
    }
    if (this.gesto?.tipo === 'girar' && this.emGiro) {
      const { direcao } = this.gesto;
      this.emGiro.velocidade = velocidade.dot(direcao) / direcao.lengthSq();
      this.emGiro.alvo = quartoMaisProximo(this.emGiro);
    }
    if (this.endireitarAoSoltar) this.endireitar(0);
    this.endireitarAoSoltar = false;
    this.gesto = null;
    this.dedo = null;
    this.pedirQuadro();
  }

  /** Escolhe, pela direção do dedo, em torno de qual eixo a camada gira. */
  private decidirCamada(gesto: Extract<Gesto, { tipo: 'decidir' }>, onde: Vector2): void {
    const arrastado = onde.clone().sub(gesto.inicio);
    if (arrastado.length() < PIXELS_PARA_DECIDIR) return;
    const { toque } = gesto;
    const escolhido = this.mira.escolherEixo(toque, arrastado);
    if (!escolhido) return;

    this.modelo.acender(() => false);
    this.emGiro = {
      eixo: escolhido.eixo,
      camada: camadaDaPeca(this.cubo, toque.peca, escolhido.eixo),
      mola: MOLA_DO_GIRO,
      angulo: 0,
      velocidade: 0,
      alvo: null,
      proximosAlvos: [],
      podeSegurar: true,
      avisaEncaixe: true,
      aoParar: this.opcoes.aoGirar,
    };
    this.opcoes.aoComecarGiro();
    // Conta a partir daqui: a camada não salta os pixels gastos na decisão.
    this.gesto = { tipo: 'girar', inicio: onde, direcao: escolhido.direcao, anguloInicial: 0 };
  }

  private virar(pixels: Vector2): void {
    this.modelo.grupo.quaternion
      .premultiply(rotacao('y', pixels.x * RADIANOS_POR_PIXEL))
      .premultiply(rotacao('x', pixels.y * RADIANOS_POR_PIXEL));
  }
}
