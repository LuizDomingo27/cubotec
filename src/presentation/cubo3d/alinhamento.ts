import { Quaternion, Vector3, type Object3D } from 'three';
import { criarCubo, EIXOS, posicaoDaPeca, type Cubo, type Vetor } from '../../domain/cubo';
import { MOLA_DO_ALINHAMENTO } from './aparencia';
import { avancarMola, type Movimento } from './mola';
import { rotacaoDaPeca, VETOR_DO_EIXO } from './orientacao';

export interface PecaTorta {
  /** Índice, no cubo recém-criado, da peça que ocupa este lugar. */
  readonly indice: number;
  readonly lugar: Vetor;
  /** Quanto o símbolo está girado em relação ao cubo em pé. */
  readonly giro: Quaternion;
}

const RETO = new Quaternion();
const QUASE_RETO = 0.01;
/** Quanto a peça sai do cubo no meio do giro, para não raspar nas vizinhas. */
const SALTO = 0.22;

/**
 * Do 3×3 em diante, os centros podem terminar girados no próprio lugar, ou trocados
 * com outros da mesma face, e o cubo está montado do mesmo jeito.
 */
export function acharPecasTortas(montado: Cubo): PecaTorta[] {
  const [canto] = montado.pecas;
  if (!canto) return [];
  const desvirar = rotacaoDaPeca(canto).invert();
  const reto = criarCubo(montado.tamanho);
  return montado.pecas.flatMap((peca) => {
    const giro = desvirar.clone().multiply(rotacaoDaPeca(peca));
    if (giro.angleTo(RETO) < QUASE_RETO) return [];
    const { x, y, z } = posicaoDaPeca(peca);
    const onde = new Vector3(x, y, z).applyQuaternion(desvirar);
    const indice = reto.pecas.findIndex(({ origem }) =>
      EIXOS.every((eixo) => Math.abs(origem[eixo] - onde[eixo]) < QUASE_RETO),
    );
    const lugar = reto.pecas[indice]?.origem;
    return lugar ? [{ indice, lugar, giro }] : [];
  });
}

/** Põe em pé os símbolos dos centros, cada um girando no próprio lugar. */
export class Alinhamento {
  private movimento: Movimento = { valor: 0, velocidade: 0 };

  constructor(
    private readonly tortas: readonly PecaTorta[],
    private readonly caixas: readonly Object3D[],
  ) {
    this.posicionar(0);
  }

  /** Devolve falso quando todos estão em pé. */
  avancar(segundos: number): boolean {
    const passo = avancarMola(this.movimento, 1, MOLA_DO_ALINHAMENTO, segundos);
    if (passo.parou) return this.terminar();
    this.movimento = passo;
    this.posicionar(passo.valor);
    return true;
  }

  /** Vai direto para o fim, para quem pede menos movimento. */
  terminar(): false {
    this.posicionar(1);
    return false;
  }

  private posicionar(valor: number): void {
    for (const { indice, lugar, giro } of this.tortas) {
      const caixa = this.caixas[indice];
      if (!caixa) continue;
      const salto = SALTO * Math.sin(Math.PI * valor);
      caixa.position.set(lugar.x, lugar.y, lugar.z).addScaledVector(paraFora(lugar), salto);
      caixa.quaternion.slerpQuaternions(giro, RETO, valor);
    }
  }
}

/** A direção da face em que o centro está. */
function paraFora(lugar: Vetor): Vector3 {
  const [eixo] = EIXOS.toSorted((a, b) => Math.abs(lugar[b]) - Math.abs(lugar[a]));
  return VETOR_DO_EIXO[eixo ?? 'y'].clone().multiplyScalar(Math.sign(lugar[eixo ?? 'y']));
}
