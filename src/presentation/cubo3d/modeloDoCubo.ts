import {
  BoxGeometry,
  ExtrudeGeometry,
  Group,
  Matrix4,
  Mesh,
  MeshPhysicalMaterial,
  Shape,
  Vector3,
  type BufferGeometry,
  type Material,
  type Texture,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { Colecao } from '../../domain/colecoes';
import { adesivosDaPeca, FACES, NORMAL_DA_FACE, type Cubo, type Face } from '../../domain/cubo';
import { criarTexturaDoAdesivo } from './adesivos';
import { APARENCIA } from './aparencia';

const FOLGA_ENTRE_PECAS = 0.03;
const CANTO_DA_PECA = 0.09;

export interface ModeloDoCubo {
  readonly grupo: Group;
  /** Um grupo por peça, na mesma ordem de cubo.pecas. */
  readonly pecas: readonly Group[];
  /** Blocos invisíveis e exatos, usados para saber qual peça foi tocada. */
  readonly alvos: readonly Mesh[];
  /** Acende o corpo das peças escolhidas pelo índice e apaga o das outras. */
  acender(escolhida: (indice: number) => boolean): void;
  liberar(): void;
}

export function criarModeloDoCubo(cubo: Cubo, colecao: Colecao): ModeloDoCubo {
  const corpo = new RoundedBoxGeometry(
    1 - FOLGA_ENTRE_PECAS,
    1 - FOLGA_ENTRE_PECAS,
    1 - FOLGA_ENTRE_PECAS,
    4,
    CANTO_DA_PECA,
  );
  const alvo = new BoxGeometry(1, 1, 1);
  const adesivo = criarFormaDoAdesivo();
  const apagado = criarMaterialDoCorpo(APARENCIA.corpo);
  const aceso = criarMaterialDoCorpo(APARENCIA.corpoAceso);
  const texturas = criarPorFace((face) => criarTexturaDoAdesivo(colecao.tecnologias[face]));
  const materiais = criarPorFace((face) => criarMaterialDoAdesivo(texturas[face]));

  const grupo = new Group();
  const alvos: Mesh[] = [];
  const corpos: Mesh[] = [];
  const pecas = cubo.pecas.map((peca) => {
    const grupoDaPeca = new Group();
    const alvoDaPeca = new Mesh(alvo);
    alvoDaPeca.visible = false;
    const corpoDaPeca = new Mesh(corpo, apagado);
    grupoDaPeca.add(corpoDaPeca, alvoDaPeca);
    corpos.push(corpoDaPeca);
    for (const face of adesivosDaPeca(cubo, peca)) {
      grupoDaPeca.add(posicionarAdesivo(new Mesh(adesivo, materiais[face]), face));
    }
    grupo.add(grupoDaPeca);
    alvos.push(alvoDaPeca);
    return grupoDaPeca;
  });
  grupo.scale.setScalar(2 / cubo.tamanho);

  const descartaveis: (BufferGeometry | Material | Texture)[] = [
    corpo,
    alvo,
    adesivo,
    apagado,
    aceso,
    ...Object.values(texturas),
    ...Object.values(materiais),
  ];
  return {
    grupo,
    pecas,
    alvos,
    acender: (escolhida) =>
      corpos.forEach((malha, indice) => {
        malha.material = escolhida(indice) ? aceso : apagado;
      }),
    liberar: () => descartaveis.forEach((item) => item.dispose()),
  };
}

function criarPorFace<Valor>(criar: (face: Face) => Valor): Record<Face, Valor> {
  const [direita, esquerda, cima, baixo, frente, tras] = FACES;
  return {
    direita: criar(direita),
    esquerda: criar(esquerda),
    cima: criar(cima),
    baixo: criar(baixo),
    frente: criar(frente),
    tras: criar(tras),
  };
}

function criarMaterialDoCorpo(corpo: {
  readonly cor: string;
  readonly aspereza: number;
  readonly metal: number;
}): MeshPhysicalMaterial {
  return new MeshPhysicalMaterial({
    color: corpo.cor,
    roughness: corpo.aspereza,
    metalness: corpo.metal,
  });
}

function criarMaterialDoAdesivo(textura: Texture): MeshPhysicalMaterial {
  const { verniz } = APARENCIA.adesivo;
  return new MeshPhysicalMaterial({
    map: textura,
    roughness: 0.55 - verniz * 0.2,
    clearcoat: verniz,
    clearcoatRoughness: 0.25,
  });
}

function criarFormaDoAdesivo(): ExtrudeGeometry {
  const { adesivo } = APARENCIA;
  const metade = adesivo.largura / 2;
  const canto = adesivo.canto;
  const contorno = new Shape()
    .moveTo(-metade + canto, -metade)
    .lineTo(metade - canto, -metade)
    .quadraticCurveTo(metade, -metade, metade, -metade + canto)
    .lineTo(metade, metade - canto)
    .quadraticCurveTo(metade, metade, metade - canto, metade)
    .lineTo(-metade + canto, metade)
    .quadraticCurveTo(-metade, metade, -metade, metade - canto)
    .lineTo(-metade, -metade + canto)
    .quadraticCurveTo(-metade, -metade, -metade + canto, -metade);
  const borda = adesivo.altura / 2;
  const forma = new ExtrudeGeometry(contorno, {
    depth: borda,
    bevelEnabled: true,
    bevelThickness: borda,
    bevelSize: borda,
    bevelOffset: -borda,
    bevelSegments: 3,
    curveSegments: 8,
  });
  // A textura cobre o adesivo inteiro, inclusive a borda arredondada.
  const posicoes = forma.getAttribute('position');
  const uv = forma.getAttribute('uv');
  for (let i = 0; i < posicoes.count; i++) {
    uv.setXY(i, posicoes.getX(i) / adesivo.largura + 0.5, posicoes.getY(i) / adesivo.largura + 0.5);
  }
  return forma;
}

function posicionarAdesivo(adesivo: Mesh, face: Face): Mesh {
  const normal = vetor(NORMAL_DA_FACE[face]);
  const acima =
    face === 'cima'
      ? new Vector3(0, 0, -1)
      : face === 'baixo'
        ? new Vector3(0, 0, 1)
        : new Vector3(0, 1, 0);
  const aoLado = new Vector3().crossVectors(acima, normal);
  adesivo.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(aoLado, acima, normal));
  adesivo.position.copy(normal).multiplyScalar((1 - FOLGA_ENTRE_PECAS) / 2);
  return adesivo;
}

function vetor({ x, y, z }: { readonly x: number; readonly y: number; readonly z: number }) {
  return new Vector3(x, y, z);
}
