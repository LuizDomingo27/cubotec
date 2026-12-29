import {
  BoxGeometry,
  DynamicDrawUsage,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshPhysicalMaterial,
  Shape,
  Vector3,
  type BufferGeometry,
  type Object3D,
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
  /**
   * Uma caixa invisível por peça, na mesma ordem de cubo.pecas. Diz onde a peça está
   * e, por ser exata, qual foi tocada. O desenho o acompanha em `atualizar`.
   */
  readonly pecas: readonly Mesh[];
  /** Acende o corpo das peças escolhidas pelo índice e apaga o das outras. */
  acender(escolhida: (indice: number) => boolean): void;
  /** Leva o desenho para onde as peças estão. Chame antes de cada quadro. */
  atualizar(): void;
  liberar(): void;
}

export function criarModeloDoCubo(cubo: Cubo, colecao: Colecao): ModeloDoCubo {
  const caixa = new BoxGeometry(1, 1, 1);
  const pecas = cubo.pecas.map(() => {
    const peca = new Mesh(caixa);
    peca.visible = false;
    return peca;
  });

  const corpo = new RoundedBoxGeometry(
    1 - FOLGA_ENTRE_PECAS,
    1 - FOLGA_ENTRE_PECAS,
    1 - FOLGA_ENTRE_PECAS,
    4,
    CANTO_DA_PECA,
  );
  const apagados = new Copias(corpo, criarMaterialDoCorpo(APARENCIA.corpo), pecas);
  const acesos = new Copias(corpo, criarMaterialDoCorpo(APARENCIA.corpoAceso), pecas);
  const adesivos = FACES.map((face) => {
    const comAdesivo = pecas.filter((_, indice) => {
      const peca = cubo.pecas[indice];
      return peca !== undefined && adesivosDaPeca(cubo, peca).includes(face);
    });
    const textura = criarTexturaDoAdesivo(colecao.tecnologias[face]);
    return new Copias(criarFormaDoAdesivo(face), criarMaterialDoAdesivo(textura), comAdesivo);
  });
  const copias = [apagados, acesos, ...adesivos];

  const grupo = new Group();
  grupo.add(...pecas, ...copias.map(({ malha }) => malha));
  grupo.scale.setScalar(2 / cubo.tamanho);

  const acender = (escolhida: (indice: number) => boolean) => {
    acesos.pecas = pecas.filter((_, indice) => escolhida(indice));
    apagados.pecas = pecas.filter((_, indice) => !escolhida(indice));
  };
  acender(() => false);
  return {
    grupo,
    pecas,
    acender,
    atualizar: () => {
      for (const peca of pecas) peca.updateMatrix();
      for (const cada of copias) cada.atualizar();
    },
    liberar: () => {
      caixa.dispose();
      for (const cada of copias) cada.liberar();
    },
  };
}

/**
 * A mesma forma em várias peças, desenhada de uma vez só. Uma a uma, as 98 peças e os
 * 150 adesivos do 5×5 seriam pesados demais para um celular simples.
 */
class Copias {
  readonly malha: InstancedMesh<BufferGeometry, MeshPhysicalMaterial>;

  constructor(
    forma: BufferGeometry,
    material: MeshPhysicalMaterial,
    public pecas: readonly Object3D[],
  ) {
    this.malha = new InstancedMesh(forma, material, pecas.length);
    this.malha.instanceMatrix.setUsage(DynamicDrawUsage);
    // O cubo está sempre inteiro na tela: não há cópia para deixar de desenhar.
    this.malha.frustumCulled = false;
  }

  atualizar(): void {
    this.malha.count = this.pecas.length;
    this.pecas.forEach((peca, indice) => this.malha.setMatrixAt(indice, peca.matrix));
    this.malha.instanceMatrix.needsUpdate = true;
  }

  liberar(): void {
    this.malha.dispose();
    this.malha.geometry.dispose();
    this.malha.material.map?.dispose();
    this.malha.material.dispose();
  }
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

/** O adesivo já no lugar dele em uma peça em pé, no lado pedido. */
function criarFormaDoAdesivo(face: Face): ExtrudeGeometry {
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
  return forma.applyMatrix4(lugarDoAdesivo(face));
}

function lugarDoAdesivo(face: Face): Matrix4 {
  const normal = vetor(NORMAL_DA_FACE[face]);
  const acima =
    face === 'cima'
      ? new Vector3(0, 0, -1)
      : face === 'baixo'
        ? new Vector3(0, 0, 1)
        : new Vector3(0, 1, 0);
  const aoLado = new Vector3().crossVectors(acima, normal);
  return new Matrix4()
    .makeBasis(aoLado, acima, normal)
    .setPosition(normal.clone().multiplyScalar((1 - FOLGA_ENTRE_PECAS) / 2));
}

function vetor({ x, y, z }: { readonly x: number; readonly y: number; readonly z: number }) {
  return new Vector3(x, y, z);
}
