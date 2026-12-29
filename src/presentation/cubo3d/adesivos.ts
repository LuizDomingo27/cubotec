import { CanvasTexture, SRGBColorSpace } from 'three';
import type { Tecnologia } from '../../domain/colecoes';
import { APARENCIA } from './aparencia';
import { SIMBOLOS } from './simbolos';

const LADO_DA_TEXTURA = 512;
const LARGURA_DO_NOME = 84;
const ESPERA_DA_LETRA_MS = 3_000;

/** Espera a letra por um tempo curto: sem ela, os nomes saem com a letra do sistema. */
export async function carregarLetraDosAdesivos(): Promise<void> {
  const limite = new Promise((resolver) => setTimeout(resolver, ESPERA_DA_LETRA_MS));
  await Promise.race([document.fonts.load(APARENCIA.letra), limite]);
}

/** Desenha o adesivo de uma tecnologia. A letra precisa ter sido carregada antes. */
export function criarTexturaDoAdesivo(tecnologia: Tecnologia): CanvasTexture {
  const quadro = document.createElement('canvas');
  quadro.width = LADO_DA_TEXTURA;
  quadro.height = LADO_DA_TEXTURA;
  const pincel = quadro.getContext('2d');
  if (!pincel) throw new Error('O navegador não abriu a área de desenho dos símbolos');

  const { cor, tracos, pontos = [] } = SIMBOLOS[tecnologia];
  pincel.scale(LADO_DA_TEXTURA / 100, LADO_DA_TEXTURA / 100);
  pincel.fillStyle = cor;
  pincel.fillRect(0, 0, 100, 100);

  pincel.strokeStyle = APARENCIA.tinta;
  pincel.fillStyle = APARENCIA.tinta;
  pincel.lineWidth = APARENCIA.traco;
  pincel.lineCap = 'round';
  pincel.lineJoin = 'round';
  pincel.stroke(new Path2D(tracos));
  for (const [x, y, raio] of pontos) {
    pincel.beginPath();
    pincel.arc(x, y, raio, 0, Math.PI * 2);
    pincel.fill();
  }

  pincel.font = APARENCIA.letra;
  pincel.textAlign = 'center';
  pincel.fillText(tecnologia, 50, 87, LARGURA_DO_NOME);

  const textura = new CanvasTexture(quadro);
  textura.colorSpace = SRGBColorSpace;
  textura.anisotropy = 8;
  return textura;
}
