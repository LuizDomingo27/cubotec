import type { Vector2, Vector3 } from 'three';
import { EIXOS, type Cubo, type Eixo, type Peca } from '../../domain/cubo';
import type { ModeloDoCubo } from './modeloDoCubo';
import { VETOR_DO_EIXO } from './orientacao';
import type { Palco3d } from './palco3d';

/** Onde o dedo encostou, nas medidas do próprio cubo. */
export interface Toque {
  readonly ponto: Vector3;
  readonly normal: Vector3;
  readonly peca: Peca;
}

export interface EixoEscolhido {
  readonly eixo: Eixo;
  /** Pixels que o ponto tocado anda na tela para cada radiano de giro. */
  readonly direcao: Vector2;
}

/** Abaixo disto, a face tocada está de lado para o eixo e pode girar em torno dele. */
const DE_LADO = 0.5;
/** Radianos usados para medir a direção do giro na tela. */
const PASSO = 0.01;

/** Traduz pontos da tela em peças tocadas e em direções de giro. */
export class MiraDoCubo {
  constructor(
    private readonly modelo: ModeloDoCubo,
    private readonly palco: Palco3d,
  ) {}

  achar(onde: Vector2, cubo: Cubo): Toque | null {
    const { grupo, pecas } = this.modelo;
    grupo.updateMatrixWorld();
    const acerto = this.palco.acharEm(onde, pecas);
    if (!acerto?.face) return null;
    const peca = cubo.pecas[pecas.findIndex((caixa) => caixa === acerto.object)];
    if (!peca) return null;
    const normal = acerto.face.normal
      .clone()
      .transformDirection(acerto.object.matrixWorld)
      .applyQuaternion(grupo.quaternion.clone().invert());
    return { peca, normal, ponto: grupo.worldToLocal(acerto.point.clone()) };
  }

  podeGirarEm({ normal }: Toque, eixo: Eixo): boolean {
    return Math.abs(normal[eixo]) < DE_LADO;
  }

  /** O eixo em que o giro mais acompanha o movimento do dedo. */
  escolherEixo(toque: Toque, arrastado: Vector2): EixoEscolhido | null {
    const [melhor] = EIXOS.filter((eixo) => this.podeGirarEm(toque, eixo))
      .map((eixo) => {
        const direcao = this.direcaoNaTela(toque, eixo);
        return { eixo, direcao, acerto: Math.abs(arrastado.dot(direcao)) / direcao.length() };
      })
      .sort((a, b) => b.acerto - a.acerto);
    return melhor ?? null;
  }

  /** Pixels que o ponto tocado anda na tela para cada radiano de giro no eixo. */
  direcaoNaTela({ ponto, normal }: Toque, eixo: Eixo): Vector2 {
    const { grupo } = this.modelo;
    // Da face até o eixo há metade do cubo, que na tela mede sempre 1.
    const raio = 1 / grupo.scale.x;
    const depois = ponto
      .clone()
      .addScaledVector(VETOR_DO_EIXO[eixo].clone().cross(normal), raio * PASSO);
    const naTela = (local: Vector3) => this.palco.paraTela(grupo.localToWorld(local.clone()));
    return naTela(depois).sub(naTela(ponto)).divideScalar(PASSO);
  }
}
