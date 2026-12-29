import { Vector2 } from 'three';

const JANELA_MS = 80;
const MENOR_INTERVALO_EM_SEGUNDOS = 1 / 120;

/** Guarda os últimos pontos do dedo para saber a velocidade em que ele soltou. */
export class RastroDoDedo {
  private pontos: { readonly quando: number; readonly onde: Vector2 }[] = [];

  recomecar(quando: number, onde: Vector2): void {
    this.pontos = [{ quando, onde }];
  }

  marcar(quando: number, onde: Vector2): void {
    this.pontos = [...this.pontos, { quando, onde }].filter(
      (ponto) => quando - ponto.quando <= JANELA_MS,
    );
  }

  /** Em pixels por segundo. Zero se o dedo parou antes de soltar. */
  velocidade(agora: number): Vector2 {
    const primeiro = this.pontos[0];
    const ultimo = this.pontos.at(-1);
    if (!primeiro || !ultimo || agora - ultimo.quando > JANELA_MS) return new Vector2();
    const segundos = (ultimo.quando - primeiro.quando) / 1000;
    return ultimo.onde
      .clone()
      .sub(primeiro.onde)
      .divideScalar(Math.max(segundos, MENOR_INTERVALO_EM_SEGUNDOS));
  }
}
