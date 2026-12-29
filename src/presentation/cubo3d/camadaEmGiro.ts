import { reduzirQuartos, type Eixo, type Giro } from '../../domain/cubo';
import type { Mola } from './mola';

export const QUARTO_DE_VOLTA = Math.PI / 2;
/** Quanto do impulso do dedo entra na conta de onde a camada vai parar, em segundos. */
const IMPULSO = 0.1;
/** Faltando menos que isto para parar, um toque já vale como gesto novo. */
const QUASE_PARADA = Math.PI / 6;

/** Uma camada fora do lugar, presa ao dedo ou indo até o alvo. */
export interface CamadaEmGiro {
  readonly eixo: Eixo;
  readonly camada: number;
  readonly mola: Mola;
  angulo: number;
  velocidade: number;
  /** Nulo enquanto a camada está segura no lugar. */
  alvo: number | null;
  /** Para onde ir depois do alvo atual. */
  readonly proximosAlvos: number[];
  /** Só a camada movida pelo dedo pode ser segurada de novo no caminho. */
  readonly podeSegurar: boolean;
  readonly aoParar: (giro: Giro | null) => void;
}

/** O impulso leva a camada até o próximo quarto de volta, nunca além dele. */
export function quartoMaisProximo({ angulo, velocidade }: CamadaEmGiro): number {
  const quartos = angulo / QUARTO_DE_VOLTA;
  const comImpulso = Math.round((angulo + velocidade * IMPULSO) / QUARTO_DE_VOLTA);
  const alcancavel = Math.min(Math.max(comImpulso, Math.floor(quartos)), Math.ceil(quartos));
  return alcancavel * QUARTO_DE_VOLTA;
}

export function aindaDaParaSegurar({ podeSegurar, alvo, angulo }: CamadaEmGiro): boolean {
  return podeSegurar && alvo !== null && Math.abs(alvo - angulo) >= QUASE_PARADA;
}

/** O giro que a camada fez, ou nulo se ela volta para onde estava. */
export function giroFeito({ eixo, camada, angulo, alvo }: CamadaEmGiro): Giro | null {
  const quartos = reduzirQuartos(Math.round((alvo ?? angulo) / QUARTO_DE_VOLTA));
  return quartos && { eixo, camada, quartos };
}
