import { CanvasTexture, SRGBColorSpace } from 'three';
import type { Face } from '../../domain/cubo';
import type { Aparencia } from './aparencias';

interface Simbolo {
  readonly nome: string;
  /** Traços em uma área de 100×100, com o desenho na parte de cima. */
  readonly tracos: string;
  readonly pontos?: readonly (readonly [x: number, y: number, raio: number])[];
}

// Símbolos próprios, desenhados para o jogo. Nenhum imita o logo oficial.
const SIMBOLOS: Readonly<Record<Face, Simbolo>> = {
  frente: {
    nome: 'JavaScript',
    tracos:
      'M39 19 C30 19 33 27 33 33 C33 39 31 42 26 42 C31 42 33 45 33 51 C33 57 30 65 39 65 M61 19 C70 19 67 27 67 33 C67 39 69 42 74 42 C69 42 67 45 67 51 C67 57 70 65 61 65',
    pontos: [
      [50, 33, 4.5],
      [50, 51, 4.5],
    ],
  },
  direita: {
    nome: 'TypeScript',
    tracos: 'M27 26 L13 42 L27 58 M73 26 L87 42 L73 58 M38 27 H62 M50 27 V59',
  },
  cima: {
    nome: 'Python',
    tracos:
      'M12 61 C17 49 27 48 33 57 C39 67 52 68 55 55 C58 43 47 36 51 27 C55 18 75 17 77 28 C78 35 71 37 65 36 M84 31 L92 28 M84 31 L92 35',
    pontos: [[66, 27.5, 2.4]],
  },
  esquerda: {
    nome: 'Java',
    tracos:
      'M66.7 22.1 A26 18 -50 0 1 33.3 61.9 A26 18 -50 0 1 66.7 22.1 M66.7 22.1 C50 24 64 43 50 42 C36 41 50 60 33.3 61.9',
  },
  baixo: {
    nome: 'C#',
    tracos: 'M43 19 L35 66 M65 19 L57 66 M26 34 H76 M23 51 H73',
  },
  tras: {
    nome: 'Go',
    tracos: 'M50 18 A24 24 0 1 1 49.900 18 M38 42 H61 M53 33 L62 42 L53 51',
  },
};

const LADO_DA_TEXTURA = 512;

export async function carregarLetra(aparencia: Aparencia): Promise<void> {
  await document.fonts.load(aparencia.letra);
}

/** Desenha o adesivo de uma tecnologia. A letra precisa ter sido carregada antes. */
export function criarTexturaDoAdesivo(face: Face, aparencia: Aparencia): CanvasTexture {
  const quadro = document.createElement('canvas');
  quadro.width = LADO_DA_TEXTURA;
  quadro.height = LADO_DA_TEXTURA;
  const pincel = quadro.getContext('2d');
  if (!pincel) throw new Error('O navegador não abriu a área de desenho dos símbolos');

  const { fundo, tinta } = aparencia.cores[face];
  const simbolo = SIMBOLOS[face];
  pincel.scale(LADO_DA_TEXTURA / 100, LADO_DA_TEXTURA / 100);
  pincel.fillStyle = fundo;
  pincel.fillRect(0, 0, 100, 100);

  pincel.strokeStyle = tinta;
  pincel.fillStyle = tinta;
  pincel.lineWidth = aparencia.traco;
  pincel.lineCap = 'round';
  pincel.lineJoin = 'round';
  pincel.stroke(new Path2D(simbolo.tracos));
  for (const [x, y, raio] of simbolo.pontos ?? []) {
    pincel.beginPath();
    pincel.arc(x, y, raio, 0, Math.PI * 2);
    pincel.fill();
  }

  pincel.font = aparencia.letra;
  pincel.textAlign = 'center';
  pincel.fillText(simbolo.nome, 50, 87, 84);

  const textura = new CanvasTexture(quadro);
  textura.colorSpace = SRGBColorSpace;
  textura.anisotropy = 8;
  return textura;
}
