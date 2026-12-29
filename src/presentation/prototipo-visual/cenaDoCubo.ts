import {
  CanvasTexture,
  DirectionalLight,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Quaternion,
  Raycaster,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  camadaDaPeca,
  criarCubo,
  estaMontado,
  girar,
  posicaoDaPeca,
  type Cubo,
  type Eixo,
  type Giro,
  type Peca,
} from '../../domain/cubo';
import type { Aparencia } from './aparencias';
import { criarModeloDoCubo, type ModeloDoCubo } from './modeloDoCubo';
import { avancarMola, type Mola } from './mola';

const TAMANHO = 2;
const QUARTO_DE_VOLTA = Math.PI / 2;
const ABERTURA_DA_CAMERA = 28;
const RAIO_COM_FOLGA = 1.86;
const PIXELS_PARA_DECIDIR = 7;
const RADIANOS_POR_PIXEL = 0.009;
const ATRITO_DA_VIRADA = 5;
/** Quanto do impulso do dedo entra na conta de onde a camada vai parar, em segundos. */
const IMPULSO = 0.1;
const JANELA_DA_VELOCIDADE_MS = 80;
/** Faltando menos que isto para parar, um toque já vale como gesto novo. */
const QUASE_PARADA = Math.PI / 6;
const EIXOS: Readonly<Record<Eixo, Vector3>> = {
  x: new Vector3(1, 0, 0),
  y: new Vector3(0, 1, 0),
  z: new Vector3(0, 0, 1),
};
const VISTA_INICIAL = new Quaternion()
  .setFromAxisAngle(EIXOS.x, 0.52)
  .multiply(new Quaternion().setFromAxisAngle(EIXOS.y, -0.68));
const MOLA_DA_VITORIA: Mola = { resposta: 1.1, amortecimento: 1 };

interface GiroAtivo {
  readonly eixo: Eixo;
  readonly camada: number;
  angulo: number;
  velocidade: number;
  /** Nulo enquanto o dedo segura a camada. */
  alvo: number | null;
  /** Falso para embaralhar e desfazer, que vão sempre até o fim. */
  readonly doJogador: boolean;
  readonly aoParar: (giro: Giro | null) => void;
}

interface Vitoria {
  readonly inicio: Quaternion;
  readonly voltas: 0 | 1;
  valor: number;
  velocidade: number;
}

interface Toque {
  readonly ponto: Vector3;
  readonly normal: Vector3;
  readonly peca: Peca;
}

type Gesto =
  | { readonly tipo: 'virar'; anterior: Vector2 }
  | { readonly tipo: 'decidir'; readonly inicio: Vector2; readonly toque: Toque }
  | {
      readonly tipo: 'girar';
      readonly inicio: Vector2;
      readonly direcao: Vector2;
      readonly anguloInicial: number;
    };

export interface OpcoesDaCena {
  readonly elemento: HTMLElement;
  readonly aparencia: Aparencia;
  /** O jogador começou a mover uma camada. */
  readonly aoComecarGiro: () => void;
  /** A camada parou. O giro é nulo quando ela voltou para onde estava. */
  readonly aoGirar: (giro: Giro | null, montado: boolean) => void;
}

export class CenaDoCubo {
  /** Quando falso, arrastar em qualquer lugar só vira o cubo. */
  podeGirar = false;

  private cubo: Cubo = criarCubo(TAMANHO);
  private readonly modelo: ModeloDoCubo;
  private readonly renderizador: WebGLRenderer;
  private readonly cena = new Scene();
  private readonly camera = new PerspectiveCamera(ABERTURA_DA_CAMERA, 1, 0.1, 50);
  private readonly mira = new Raycaster();
  private readonly observador: ResizeObserver;
  private readonly escuta = new AbortController();
  private readonly menosMovimento = matchMedia('(prefers-reduced-motion: reduce)');

  private giroAtivo: GiroAtivo | null = null;
  private vitoria: Vitoria | null = null;
  private endireitarAoSoltar = false;
  private gesto: Gesto | null = null;
  private dedo: number | null = null;
  private readonly inercia = new Vector2();
  private rastro: { readonly quando: number; readonly onde: Vector2 }[] = [];
  private quadroPedido = 0;
  private quadroAnterior = 0;

  constructor(private readonly opcoes: OpcoesDaCena) {
    this.renderizador = new WebGLRenderer({ antialias: true, alpha: true });
    this.renderizador.setPixelRatio(Math.min(devicePixelRatio, 2));
    opcoes.elemento.append(this.renderizador.domElement);

    this.modelo = criarModeloDoCubo(this.cubo, opcoes.aparencia);
    this.modelo.grupo.quaternion.copy(VISTA_INICIAL);
    this.cena.add(this.modelo.grupo, criarSombra(opcoes.aparencia.sombra));
    this.iluminar();
    this.posicionarPecas();

    this.observador = new ResizeObserver(() => this.ajustarTamanho());
    this.observador.observe(opcoes.elemento);
    this.ouvirGestos();
  }

  /** Termina na hora o giro em andamento e solta a camada do dedo. */
  assentar(): void {
    this.gesto = null;
    this.concluirGiro();
  }

  /** Volta ao cubo montado, sem animação, para embaralhar a partir dele. */
  remontar(): void {
    this.assentar();
    this.cubo = criarCubo(TAMANHO);
    this.posicionarPecas();
  }

  /** Gira uma camada por comando do jogo, com a mesma mola do gesto. */
  girar(giro: Giro): Promise<void> {
    this.concluirGiro();
    return new Promise((resolver) => {
      this.giroAtivo = {
        eixo: giro.eixo,
        camada: giro.camada,
        angulo: 0,
        velocidade: 0,
        alvo: giro.quartos * QUARTO_DE_VOLTA,
        doJogador: false,
        aoParar: () => resolver(),
      };
      this.pedirQuadro();
    });
  }

  /** Endireita os símbolos com uma volta completa do cubo. */
  comemorar(): void {
    const primeira = this.cubo.pecas[0];
    if (!primeira) return;
    // Montado, o cubo pode estar virado por inteiro: passa a virada para o grupo.
    this.modelo.grupo.quaternion.multiply(quaternionDaPeca(primeira));
    this.cubo = criarCubo(TAMANHO);
    this.posicionarPecas();
    this.endireitar(1);
  }

  destruir(): void {
    cancelAnimationFrame(this.quadroPedido);
    this.escuta.abort();
    this.observador.disconnect();
    this.modelo.liberar();
    this.cena.environment?.dispose();
    this.renderizador.dispose();
    this.renderizador.domElement.remove();
  }

  private endireitar(voltas: 0 | 1): void {
    this.inercia.set(0, 0);
    const inicio = this.modelo.grupo.quaternion.clone();
    this.vitoria = { inicio, voltas, valor: 0, velocidade: 0 };
    this.pedirQuadro();
  }

  private iluminar(): void {
    const gerador = new PMREMGenerator(this.renderizador);
    this.cena.environment = gerador.fromScene(new RoomEnvironment(), 0.04).texture;
    this.cena.environmentIntensity = this.opcoes.aparencia.luzAmbiente;
    gerador.dispose();
    const luz = new DirectionalLight('#ffffff', this.opcoes.aparencia.luzDireta);
    luz.position.set(-3, 5, 6);
    this.cena.add(luz);
  }

  private ajustarTamanho(): void {
    const { clientWidth: largura, clientHeight: altura } = this.opcoes.elemento;
    if (largura === 0 || altura === 0) return;
    this.renderizador.setSize(largura, altura);
    this.camera.aspect = largura / altura;
    const meiaAbertura = (ABERTURA_DA_CAMERA * Math.PI) / 360;
    const meiaAberturaLateral = Math.atan(Math.tan(meiaAbertura) * this.camera.aspect);
    this.camera.position.z = RAIO_COM_FOLGA / Math.sin(Math.min(meiaAbertura, meiaAberturaLateral));
    this.camera.updateProjectionMatrix();
    this.desenhar();
  }

  /* ---------- quadros: só desenha quando algo se move ---------- */

  private pedirQuadro(): void {
    if (this.quadroPedido) return;
    this.quadroAnterior = performance.now();
    this.quadroPedido = requestAnimationFrame((agora) => this.avancar(agora));
  }

  private avancar(agora: number): void {
    this.quadroPedido = 0;
    const segundos = Math.min((agora - this.quadroAnterior) / 1000, 0.05);
    this.quadroAnterior = agora;
    const seguemMovendo = [
      this.avancarGiro(segundos),
      this.avancarInercia(segundos),
      this.avancarVitoria(segundos),
    ];
    this.desenhar();
    if (!seguemMovendo.includes(true) || this.quadroPedido) return;
    this.quadroPedido = requestAnimationFrame((proximo) => this.avancar(proximo));
  }

  private desenhar(): void {
    this.renderizador.render(this.cena, this.camera);
  }

  private avancarGiro(segundos: number): boolean {
    const ativo = this.giroAtivo;
    if (!ativo || ativo.alvo === null) return false;
    const passo = avancarMola(
      { valor: ativo.angulo, velocidade: ativo.velocidade },
      ativo.alvo,
      this.opcoes.aparencia.mola,
      segundos,
    );
    ativo.angulo = passo.valor;
    ativo.velocidade = passo.velocidade;
    if (passo.parou || this.menosMovimento.matches) {
      this.concluirGiro();
      return this.giroAtivo !== null;
    }
    this.posicionarPecas();
    return true;
  }

  private avancarInercia(segundos: number): boolean {
    if (this.gesto?.tipo === 'virar' || this.inercia.lengthSq() < 1) return false;
    this.virar(this.inercia.clone().multiplyScalar(segundos));
    this.inercia.multiplyScalar(Math.exp(-ATRITO_DA_VIRADA * segundos));
    return true;
  }

  private avancarVitoria(segundos: number): boolean {
    if (!this.vitoria) return false;
    const passo = avancarMola(this.vitoria, 1, MOLA_DA_VITORIA, segundos);
    const terminou = passo.parou || this.menosMovimento.matches;
    const valor = terminou ? 1 : passo.valor;
    this.vitoria.valor = valor;
    this.vitoria.velocidade = passo.velocidade;
    this.modelo.grupo.quaternion
      .slerpQuaternions(this.vitoria.inicio, VISTA_INICIAL, valor)
      .premultiply(
        new Quaternion().setFromAxisAngle(
          EIXOS.y,
          (1 - valor) * -2 * Math.PI * this.vitoria.voltas,
        ),
      );
    if (terminou) this.vitoria = null;
    return !terminou;
  }

  /** Encerra o giro em andamento onde ele ia parar e avisa quem o pediu. */
  private concluirGiro(): void {
    const ativo = this.giroAtivo;
    if (!ativo) return;
    this.giroAtivo = null;
    const giro = giroFeito(ativo);
    if (giro) this.cubo = girar(this.cubo, giro);
    this.posicionarPecas();
    ativo.aoParar(giro);
  }

  private posicionarPecas(): void {
    const ativo = this.giroAtivo;
    const giroParcial = ativo
      ? new Quaternion().setFromAxisAngle(EIXOS[ativo.eixo], ativo.angulo)
      : null;
    this.cubo.pecas.forEach((peca, indice) => {
      const grupo = this.modelo.pecas[indice];
      if (!grupo) return;
      const { x, y, z } = posicaoDaPeca(peca);
      grupo.position.set(x, y, z);
      grupo.quaternion.copy(quaternionDaPeca(peca));
      if (ativo && giroParcial && camadaDaPeca(this.cubo, peca, ativo.eixo) === ativo.camada) {
        grupo.position.applyQuaternion(giroParcial);
        grupo.quaternion.premultiply(giroParcial);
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
    this.rastro = [{ quando: evento.timeStamp, onde }];
    this.inercia.set(0, 0);
    this.gesto = this.retomarGiro(onde) ?? this.comecarGesto(onde);
    // O toque pode interromper a comemoração, mas os símbolos se endireitam depois dele.
    this.endireitarAoSoltar = this.vitoria !== null;
    this.vitoria = null;
  }

  private comecarGesto(onde: Vector2): Gesto {
    // Terminar o giro anterior muda as peças de lugar e pode até montar o cubo:
    // só depois dele dá para saber o que foi tocado.
    this.concluirGiro();
    const toque = this.podeGirar ? this.acharToque(onde) : null;
    return toque ? { tipo: 'decidir', inicio: onde, toque } : { tipo: 'virar', anterior: onde };
  }

  /** Tocar a camada que ainda se move volta a segurá-la, sem salto. */
  private retomarGiro(onde: Vector2): Gesto | null {
    const ativo = this.giroAtivo;
    if (!ativo?.doJogador) return null;
    if (Math.abs((ativo.alvo ?? 0) - ativo.angulo) < QUASE_PARADA) return null;
    const toque = this.acharToque(onde);
    if (!toque) return null;
    const naMesmaCamada = camadaDaPeca(this.cubo, toque.peca, ativo.eixo) === ativo.camada;
    const noTopoDoEixo = Math.abs(toque.normal[ativo.eixo]) > 0.5;
    if (!naMesmaCamada || noTopoDoEixo) return null;
    ativo.alvo = null;
    return {
      tipo: 'girar',
      inicio: onde,
      direcao: this.direcaoNaTela(toque, ativo.eixo),
      anguloInicial: ativo.angulo,
    };
  }

  private aoMover(evento: PointerEvent): void {
    if (evento.pointerId !== this.dedo || !this.gesto) return;
    const onde = new Vector2(evento.clientX, evento.clientY);
    this.rastro.push({ quando: evento.timeStamp, onde });
    this.rastro = this.rastro.filter(
      ({ quando }) => evento.timeStamp - quando <= JANELA_DA_VELOCIDADE_MS,
    );

    if (this.gesto.tipo === 'decidir') this.decidirCamada(this.gesto, onde);
    if (this.gesto.tipo === 'virar') {
      this.virar(onde.clone().sub(this.gesto.anterior));
      this.gesto.anterior = onde;
    } else if (this.gesto.tipo === 'girar' && this.giroAtivo) {
      const arrastado = onde.clone().sub(this.gesto.inicio);
      this.giroAtivo.angulo =
        this.gesto.anguloInicial +
        arrastado.dot(this.gesto.direcao) / this.gesto.direcao.lengthSq();
      this.posicionarPecas();
    }
    this.pedirQuadro();
  }

  private aoSoltar(evento: PointerEvent): void {
    if (evento.pointerId !== this.dedo) return;
    const velocidade = this.velocidadeDoDedo(evento.timeStamp);
    if (this.gesto?.tipo === 'virar' && !this.menosMovimento.matches) {
      this.inercia.copy(velocidade);
    }
    if (this.gesto?.tipo === 'girar' && this.giroAtivo) {
      const { direcao } = this.gesto;
      this.giroAtivo.velocidade = velocidade.dot(direcao) / direcao.lengthSq();
      this.giroAtivo.alvo = quartoMaisProximo(this.giroAtivo);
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
    const [melhor] = (['x', 'y', 'z'] as const)
      .filter((eixo) => Math.abs(toque.normal[eixo]) < 0.5)
      .map((eixo) => {
        const direcao = this.direcaoNaTela(toque, eixo);
        return { eixo, direcao, acerto: Math.abs(arrastado.dot(direcao)) / direcao.length() };
      })
      .sort((a, b) => b.acerto - a.acerto);
    if (!melhor) return;

    this.giroAtivo = {
      eixo: melhor.eixo,
      camada: camadaDaPeca(this.cubo, toque.peca, melhor.eixo),
      angulo: 0,
      velocidade: 0,
      alvo: null,
      doJogador: true,
      aoParar: (giro) => this.opcoes.aoGirar(giro, estaMontado(this.cubo)),
    };
    this.opcoes.aoComecarGiro();
    // Conta a partir daqui: a camada não salta os pixels gastos na decisão.
    this.gesto = { tipo: 'girar', inicio: onde, direcao: melhor.direcao, anguloInicial: 0 };
  }

  private acharToque(onde: Vector2): Toque | null {
    this.modelo.grupo.updateMatrixWorld();
    this.mira.setFromCamera(this.paraCoordenadaDaCamera(onde), this.camera);
    const [acerto] = this.mira.intersectObjects([...this.modelo.alvos], false);
    if (!acerto?.face) return null;
    const peca = this.cubo.pecas[this.modelo.alvos.findIndex((alvo) => alvo === acerto.object)];
    if (!peca) return null;
    const { grupo } = this.modelo;
    const normal = acerto.face.normal
      .clone()
      .transformDirection(acerto.object.matrixWorld)
      .applyQuaternion(grupo.quaternion.clone().invert());
    return { peca, normal, ponto: grupo.worldToLocal(acerto.point.clone()) };
  }

  /** Pixels que o ponto tocado anda na tela para cada radiano de giro no eixo. */
  private direcaoNaTela({ ponto, normal }: Toque, eixo: Eixo): Vector2 {
    const tangente = EIXOS[eixo].clone().cross(normal);
    const raio = TAMANHO / 2;
    const passo = 0.01;
    const depois = ponto.clone().addScaledVector(tangente, raio * passo);
    return this.paraTela(depois).sub(this.paraTela(ponto)).divideScalar(passo);
  }

  private paraTela(ponto: Vector3): Vector2 {
    const { clientWidth, clientHeight } = this.opcoes.elemento;
    const projetado = this.modelo.grupo.localToWorld(ponto.clone()).project(this.camera);
    return new Vector2((projetado.x * clientWidth) / 2, (-projetado.y * clientHeight) / 2);
  }

  private paraCoordenadaDaCamera(onde: Vector2): Vector2 {
    const { left, top, width, height } = this.opcoes.elemento.getBoundingClientRect();
    return new Vector2(((onde.x - left) / width) * 2 - 1, 1 - ((onde.y - top) / height) * 2);
  }

  private velocidadeDoDedo(agora: number): Vector2 {
    const primeiro = this.rastro[0];
    const ultimo = this.rastro.at(-1);
    if (!primeiro || !ultimo || agora - ultimo.quando > JANELA_DA_VELOCIDADE_MS) {
      return new Vector2();
    }
    const segundos = Math.max((ultimo.quando - primeiro.quando) / 1000, 1 / 120);
    return ultimo.onde.clone().sub(primeiro.onde).divideScalar(segundos);
  }

  private virar(pixels: Vector2): void {
    this.modelo.grupo.quaternion
      .premultiply(new Quaternion().setFromAxisAngle(EIXOS.y, pixels.x * RADIANOS_POR_PIXEL))
      .premultiply(new Quaternion().setFromAxisAngle(EIXOS.x, pixels.y * RADIANOS_POR_PIXEL));
  }
}

/** O impulso leva a camada até o próximo quarto de volta, nunca além dele. */
function quartoMaisProximo({ angulo, velocidade }: GiroAtivo): number {
  const quartos = angulo / QUARTO_DE_VOLTA;
  const comImpulso = Math.round((angulo + velocidade * IMPULSO) / QUARTO_DE_VOLTA);
  const alcancavel = Math.min(Math.max(comImpulso, Math.floor(quartos)), Math.ceil(quartos));
  return alcancavel * QUARTO_DE_VOLTA;
}

function giroFeito({ eixo, camada, angulo, alvo }: GiroAtivo): Giro | null {
  const quartos = Math.round((alvo ?? angulo) / QUARTO_DE_VOLTA);
  switch (((quartos % 4) + 4) % 4) {
    case 1:
      return { eixo, camada, quartos: 1 };
    case 2:
      return { eixo, camada, quartos: 2 };
    case 3:
      return { eixo, camada, quartos: -1 };
    default:
      return null;
  }
}

function quaternionDaPeca({ orientacao: { x, y, z } }: Peca): Quaternion {
  const base = new Matrix4().makeBasis(
    new Vector3(x.x, x.y, x.z),
    new Vector3(y.x, y.y, y.z),
    new Vector3(z.x, z.y, z.z),
  );
  return new Quaternion().setFromRotationMatrix(base);
}

function criarSombra(cor: string): Mesh {
  const quadro = document.createElement('canvas');
  quadro.width = 256;
  quadro.height = 256;
  const pincel = quadro.getContext('2d');
  if (pincel) {
    const mancha = pincel.createRadialGradient(128, 128, 0, 128, 128, 128);
    mancha.addColorStop(0, cor);
    mancha.addColorStop(1, 'rgba(0, 0, 0, 0)');
    pincel.fillStyle = mancha;
    pincel.fillRect(0, 0, 256, 256);
  }
  const sombra = new Mesh(
    new PlaneGeometry(3.5, 0.8),
    new MeshBasicMaterial({
      map: new CanvasTexture(quadro),
      transparent: true,
      depthWrite: false,
    }),
  );
  sombra.position.set(0, -1.72, -0.6);
  return sombra;
}
