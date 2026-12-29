import {
  CanvasTexture,
  DirectionalLight,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Raycaster,
  Scene,
  Vector2,
  WebGLRenderer,
  type Intersection,
  type Object3D,
  type Vector3,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { APARENCIA } from './aparencia';

const ABERTURA_DA_CAMERA = 28;
/** Raio da esfera que o cubo ocupa ao girar, com uma folga para a borda da tela. */
const RAIO_COM_FOLGA = 1.86;
const MAIOR_DENSIDADE = 2;

/** Câmera, luz e tela em que o cubo é desenhado. */
export class Palco3d {
  private readonly renderizador: WebGLRenderer;
  private readonly cena = new Scene();
  private readonly camera = new PerspectiveCamera(ABERTURA_DA_CAMERA, 1, 0.1, 50);
  private readonly mira = new Raycaster();
  private readonly observador: ResizeObserver;
  private readonly sombra = criarSombra();

  /** Lança erro se o navegador não oferecer WebGL. */
  constructor(
    private readonly elemento: HTMLElement,
    objeto: Object3D,
  ) {
    this.renderizador = new WebGLRenderer({ antialias: true, alpha: true });
    this.renderizador.setPixelRatio(Math.min(devicePixelRatio, MAIOR_DENSIDADE));
    elemento.append(this.renderizador.domElement);

    const luz = new DirectionalLight('#ffffff', APARENCIA.luzDireta);
    luz.position.set(-3, 5, 6);
    this.cena.add(objeto, this.sombra, luz);
    this.cena.environmentIntensity = APARENCIA.luzAmbiente;
    this.refletirAmbiente();

    this.observador = new ResizeObserver(() => this.ajustarTamanho());
    this.observador.observe(elemento);
    // O celular pode tomar a placa de vídeo de uma aba parada e devolver depois.
    this.renderizador.domElement.addEventListener('webglcontextrestored', () => {
      this.refletirAmbiente();
      this.desenhar();
    });
  }

  desenhar(): void {
    this.renderizador.render(this.cena, this.camera);
  }

  /** O objeto mais próximo sob o ponto da tela, em pixels da janela. */
  acharEm(onde: Vector2, objetos: readonly Object3D[]): Intersection | null {
    const { left, top, width, height } = this.elemento.getBoundingClientRect();
    const ponto = new Vector2(((onde.x - left) / width) * 2 - 1, 1 - ((onde.y - top) / height) * 2);
    this.mira.setFromCamera(ponto, this.camera);
    return this.mira.intersectObjects([...objetos], false)[0] ?? null;
  }

  /** Onde um ponto do espaço aparece, em pixels a partir do centro. */
  paraTela(ponto: Vector3): Vector2 {
    const { clientWidth, clientHeight } = this.elemento;
    const { x, y } = ponto.clone().project(this.camera);
    return new Vector2((x * clientWidth) / 2, (-y * clientHeight) / 2);
  }

  destruir(): void {
    this.observador.disconnect();
    this.cena.environment?.dispose();
    this.sombra.geometry.dispose();
    this.sombra.material.map?.dispose();
    this.sombra.material.dispose();
    this.renderizador.dispose();
    this.renderizador.domElement.remove();
  }

  private refletirAmbiente(): void {
    this.cena.environment?.dispose();
    const gerador = new PMREMGenerator(this.renderizador);
    this.cena.environment = gerador.fromScene(new RoomEnvironment(), 0.04).texture;
    gerador.dispose();
  }

  private ajustarTamanho(): void {
    const { clientWidth: largura, clientHeight: altura } = this.elemento;
    if (largura === 0 || altura === 0) return;
    this.renderizador.setSize(largura, altura);
    this.camera.aspect = largura / altura;
    const meiaAbertura = (ABERTURA_DA_CAMERA * Math.PI) / 360;
    const meiaAberturaLateral = Math.atan(Math.tan(meiaAbertura) * this.camera.aspect);
    this.camera.position.z = RAIO_COM_FOLGA / Math.sin(Math.min(meiaAbertura, meiaAberturaLateral));
    this.camera.updateProjectionMatrix();
    this.desenhar();
  }
}

function criarSombra(): Mesh<PlaneGeometry, MeshBasicMaterial> {
  const quadro = document.createElement('canvas');
  quadro.width = 256;
  quadro.height = 256;
  const pincel = quadro.getContext('2d');
  if (pincel) {
    const mancha = pincel.createRadialGradient(128, 128, 0, 128, 128, 128);
    mancha.addColorStop(0, APARENCIA.sombra);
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
