import { Matrix4, Quaternion, Vector3 } from 'three';
import { EIXOS, type Eixo, type Face, type Peca } from '../../domain/cubo';

export const VETOR_DO_EIXO: Readonly<Record<Eixo, Vector3>> = {
  x: new Vector3(1, 0, 0),
  y: new Vector3(0, 1, 0),
  z: new Vector3(0, 0, 1),
};

export function rotacao(eixo: Eixo, angulo: number): Quaternion {
  return new Quaternion().setFromAxisAngle(VETOR_DO_EIXO[eixo], angulo);
}

export function rotacaoDaPeca({ orientacao: { x, y, z } }: Peca): Quaternion {
  const base = new Matrix4().makeBasis(
    new Vector3(x.x, x.y, x.z),
    new Vector3(y.x, y.y, y.z),
    new Vector3(z.x, z.y, z.z),
  );
  return new Quaternion().setFromRotationMatrix(base);
}

export interface PontaDoEixo {
  readonly eixo: Eixo;
  readonly sinal: 1 | -1;
}

/** Qual eixo do cubo aponta para o lado pedido, com o cubo virado como está na tela. */
export function eixoDoLado(lado: Face, cuboVirado: Quaternion): PontaDoEixo {
  const vistos = EIXOS.map((eixo) => ({
    eixo,
    aponta: VETOR_DO_EIXO[eixo].clone().applyQuaternion(cuboVirado),
  }));
  const retirarMaisAlinhado = (direcao: Eixo): PontaDoEixo => {
    vistos.sort((a, b) => Math.abs(b.aponta[direcao]) - Math.abs(a.aponta[direcao]));
    const visto = vistos.shift();
    return { eixo: visto?.eixo ?? direcao, sinal: (visto?.aponta[direcao] ?? 1) > 0 ? 1 : -1 };
  };
  // A vertical primeiro: é a que muda menos quando o cubo vira de lado.
  const cima = retirarMaisAlinhado('y');
  const frente = retirarMaisAlinhado('z');
  const direita = retirarMaisAlinhado('x');
  const pontas: Record<Face, PontaDoEixo> = {
    cima,
    frente,
    direita,
    baixo: pontaOposta(cima),
    tras: pontaOposta(frente),
    esquerda: pontaOposta(direita),
  };
  return pontas[lado];
}

function pontaOposta({ eixo, sinal }: PontaDoEixo): PontaDoEixo {
  return { eixo, sinal: sinal === 1 ? -1 : 1 };
}
