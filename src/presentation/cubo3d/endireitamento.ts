import type { Object3D, Quaternion } from 'three';
import { MOLA_DA_VITORIA } from './aparencia';
import { avancarMola, type Movimento } from './mola';
import { rotacao } from './orientacao';

/** Leva o cubo montado de volta à vista inicial, com os símbolos em pé. */
export class Endireitamento {
  private readonly inicio: Quaternion;
  private movimento: Movimento = { valor: 0, velocidade: 0 };

  constructor(
    private readonly grupo: Object3D,
    private readonly destino: Quaternion,
    private readonly voltas: 0 | 1,
  ) {
    this.inicio = grupo.quaternion.clone();
  }

  /** Devolve falso quando o cubo chegou. */
  avancar(segundos: number): boolean {
    const { valor, velocidade, parou } = avancarMola(this.movimento, 1, MOLA_DA_VITORIA, segundos);
    if (parou) return this.terminar();
    this.movimento = { valor, velocidade };
    const falta = (1 - valor) * -2 * Math.PI * this.voltas;
    this.grupo.quaternion
      .slerpQuaternions(this.inicio, this.destino, valor)
      .premultiply(rotacao('y', falta));
    return true;
  }

  /** Vai direto para o fim, para quem pede menos movimento. */
  terminar(): false {
    this.grupo.quaternion.copy(this.destino);
    return false;
  }
}
