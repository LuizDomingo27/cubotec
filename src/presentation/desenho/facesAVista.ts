import {
  adesivoNaFace,
  criarCubo,
  embaralhar,
  posicaoDaPeca,
  type Cubo,
  type Face,
  type Vetor,
} from '../../domain/cubo';
import type { Nivel } from '../../domain/niveis';

export const FACES_A_VISTA = ['cima', 'frente', 'direita'] as const;
export type FaceAVista = (typeof FACES_A_VISTA)[number];

/** Maior que a largura do cubo, para a linha pesar mais que a coluna. */
const PESO_DA_LINHA = 10;
/** Ordem de leitura de cada face: linha a linha, da esquerda para a direita. */
const ORDEM: Readonly<Record<FaceAVista, (posicao: Vetor) => number>> = {
  cima: ({ x, z }) => z * PESO_DA_LINHA + x,
  frente: ({ x, y }) => -y * PESO_DA_LINHA + x,
  direita: ({ y, z }) => -y * PESO_DA_LINHA - z,
};

/** Os adesivos de cada face que aparece no desenho, em ordem de leitura. */
export function facesAVista(cubo: Cubo): Record<FaceAVista, Face[]> {
  return { cima: ler(cubo, 'cima'), frente: ler(cubo, 'frente'), direita: ler(cubo, 'direita') };
}

/** Montado, ou embaralhado com os giros do nível. O desenho de um nível nunca muda. */
export function cuboDoDesenho({ tamanho, numero, giros }: Nivel, montado: boolean): Cubo {
  const cubo = criarCubo(tamanho);
  return montado
    ? cubo
    : embaralhar(cubo, giros, sorteioFixo(tamanho * PESO_DA_LINHA + numero)).cubo;
}

function ler(cubo: Cubo, face: FaceAVista): Face[] {
  return cubo.pecas
    .flatMap((peca) => {
      const adesivo = adesivoNaFace(cubo, peca, face);
      return adesivo ? [{ adesivo, ordem: ORDEM[face](posicaoDaPeca(peca)) }] : [];
    })
    .sort((a, b) => a.ordem - b.ordem)
    .map(({ adesivo }) => adesivo);
}

/** Gerador de Park e Miller: a mesma semente dá sempre os mesmos números. */
function sorteioFixo(semente: number): () => number {
  const [fator, limite] = [16_807, 2_147_483_647];
  let estado = semente;
  return () => {
    estado = (estado * fator) % limite;
    return estado / limite;
  };
}
