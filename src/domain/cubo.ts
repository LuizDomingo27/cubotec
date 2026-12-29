export type Eixo = 'x' | 'y' | 'z';

export type Vetor = Readonly<Record<Eixo, number>>;

export const FACES = ['direita', 'esquerda', 'cima', 'baixo', 'frente', 'tras'] as const;

export type Face = (typeof FACES)[number];

/** Para onde cada eixo original da peça aponta agora. */
export type Orientacao = Readonly<Record<Eixo, Vetor>>;

export interface Peca {
  /** Posição no cubo montado, com o centro do cubo em zero. */
  readonly origem: Vetor;
  readonly orientacao: Orientacao;
}

export interface Cubo {
  readonly tamanho: number;
  readonly pecas: readonly Peca[];
}

export type Quartos = 1 | -1 | 2;

export interface Giro {
  readonly eixo: Eixo;
  /** Índice da camada no eixo, de 0 a tamanho - 1. */
  readonly camada: number;
  /** Quartos de volta. O positivo é anti-horário para quem olha da ponta positiva do eixo. */
  readonly quartos: Quartos;
}

export class TamanhoInvalidoError extends Error {
  constructor(tamanho: number) {
    super(`O tamanho do cubo deve ser um inteiro de 2 a 5, e veio ${tamanho}`);
    this.name = 'TamanhoInvalidoError';
  }
}

export class CamadaInvalidaError extends Error {
  constructor(camada: number, tamanho: number) {
    super(`A camada deve ir de 0 a ${tamanho - 1} neste cubo, e veio ${camada}`);
    this.name = 'CamadaInvalidaError';
  }
}

export class QuantidadeDeGirosInvalidaError extends Error {
  constructor(quantidade: number) {
    super(`A quantidade de giros deve ser um inteiro a partir de 1, e veio ${quantidade}`);
    this.name = 'QuantidadeDeGirosInvalidaError';
  }
}

export class SorteioInvalidoError extends Error {
  constructor(sorteado: number) {
    super(`O sorteio deve ir de 0 (incluso) a 1 (excluso), e veio ${sorteado}`);
    this.name = 'SorteioInvalidoError';
  }
}

export interface Embaralhamento {
  readonly cubo: Cubo;
  readonly giros: readonly Giro[];
}

export const EIXOS = ['x', 'y', 'z'] as const;
export const QUARTOS = [1, -1, 2] as const;
const MENOR_TAMANHO = 2;
const MAIOR_TAMANHO = 5;

const GIRO_DOS_QUARTOS: readonly (Quartos | null)[] = [null, 1, 2, -1];

const SEM_GIRO: Orientacao = {
  x: { x: 1, y: 0, z: 0 },
  y: { x: 0, y: 1, z: 0 },
  z: { x: 0, y: 0, z: 1 },
};

export const NORMAL_DA_FACE: Readonly<Record<Face, Vetor>> = {
  direita: { x: 1, y: 0, z: 0 },
  esquerda: { x: -1, y: 0, z: 0 },
  cima: { x: 0, y: 1, z: 0 },
  baixo: { x: 0, y: -1, z: 0 },
  frente: { x: 0, y: 0, z: 1 },
  tras: { x: 0, y: 0, z: -1 },
};

/** Cria o cubo montado. Lança TamanhoInvalidoError fora de 2 a 5. */
export function criarCubo(tamanho: number): Cubo {
  if (!Number.isInteger(tamanho) || tamanho < MENOR_TAMANHO || tamanho > MAIOR_TAMANHO) {
    throw new TamanhoInvalidoError(tamanho);
  }
  const limite = limiteDoCubo(tamanho);
  const coordenadas = Array.from({ length: tamanho }, (_, indice) => indice - limite);
  const pecas = coordenadas.flatMap((x) =>
    coordenadas.flatMap((y) =>
      coordenadas
        .filter((z) => [x, y, z].some((valor) => Math.abs(valor) === limite))
        .map((z) => ({ origem: { x, y, z }, orientacao: SEM_GIRO })),
    ),
  );
  return { tamanho, pecas };
}

/** Só as peças de fora contam: por dentro, o cubo é oco. */
export function quantasPecas(tamanho: number): number {
  return tamanho ** 3 - (tamanho - 2) ** 3;
}

/** Gira uma camada e devolve o novo cubo. Lança CamadaInvalidaError se ela não existir. */
export function girar(cubo: Cubo, giro: Giro): Cubo {
  if (!Number.isInteger(giro.camada) || giro.camada < 0 || giro.camada >= cubo.tamanho) {
    throw new CamadaInvalidaError(giro.camada, cubo.tamanho);
  }
  const pecas = cubo.pecas.map((peca) =>
    camadaDaPeca(cubo, peca, giro.eixo) === giro.camada ? girarPeca(peca, giro) : peca,
  );
  return { ...cubo, pecas };
}

/** Giro que desfaz o giro recebido. */
export function giroContrario(giro: Giro): Giro {
  if (giro.quartos === 2) return giro;
  return { ...giro, quartos: giro.quartos === 1 ? -1 : 1 };
}

/**
 * Aplica giros sorteados. Nunca repete o eixo em seguida: no 2×2, girar as duas
 * camadas do mesmo eixo só vira o cubo inteiro, e ele continuaria montado. Se os
 * giros se completarem e o cubo voltar a ficar montado, muda a força do último.
 *
 * `sortear` devolve um número de 0 (incluso) a 1 (excluso), como Math.random.
 * Lança QuantidadeDeGirosInvalidaError se a quantidade não for um inteiro positivo
 * e SorteioInvalidoError se `sortear` sair dessa faixa.
 */
export function embaralhar(cubo: Cubo, quantidade: number, sortear: () => number): Embaralhamento {
  if (!Number.isInteger(quantidade) || quantidade < 1) {
    throw new QuantidadeDeGirosInvalidaError(quantidade);
  }
  const giros: Giro[] = [];
  while (giros.length < quantidade) {
    const eixosLivres = EIXOS.filter((eixo) => eixo !== giros.at(-1)?.eixo);
    giros.push({
      eixo: sortearUm(eixosLivres, sortear),
      camada: sortearIndice(cubo.tamanho, sortear),
      quartos: sortearUm(QUARTOS, sortear),
    });
  }
  const embaralhado = giros.reduce(girar, cubo);
  if (!estaMontado(embaralhado)) return { cubo: embaralhado, giros };
  const refeitos = giros.map((giro, i) => (i === giros.length - 1 ? comOutraForca(giro) : giro));
  return { cubo: refeitos.reduce(girar, cubo), giros: refeitos };
}

function comOutraForca(giro: Giro): Giro {
  return { ...giro, quartos: giro.quartos === 2 ? 1 : 2 };
}

export function posicaoDaPeca(peca: Peca): Vetor {
  return orientar(peca.orientacao, peca.origem);
}

/** Índice da camada em que a peça está agora, no eixo pedido. */
export function camadaDaPeca(cubo: Cubo, peca: Peca, eixo: Eixo): number {
  // Só o eixo pedido: isto roda para todas as peças a cada giro.
  return noEixo(peca.orientacao, peca.origem, eixo) + limiteDoCubo(cubo.tamanho);
}

/** Faces do cubo montado em que a peça tem adesivo. */
export function adesivosDaPeca(cubo: Cubo, peca: Peca): Face[] {
  const limite = limiteDoCubo(cubo.tamanho);
  return FACES.filter((face) => produtoEscalar(peca.origem, NORMAL_DA_FACE[face]) === limite);
}

/** De qual face original é o adesivo que a peça mostra agora na face pedida, ou nulo sem adesivo. */
export function adesivoNaFace(cubo: Cubo, peca: Peca, face: Face): Face | null {
  const normal = NORMAL_DA_FACE[face];
  const original = adesivosDaPeca(cubo, peca).find(
    (cada) => produtoEscalar(orientar(peca.orientacao, NORMAL_DA_FACE[cada]), normal) === 1,
  );
  return original ?? null;
}

/** De qual face original veio cada adesivo que aparece agora na face pedida. */
export function adesivosDaFace(cubo: Cubo, face: Face): Face[] {
  return cubo.pecas.flatMap((peca) => adesivoNaFace(cubo, peca, face) ?? []);
}

/** Diz se cada face do cubo mostra uma só tecnologia, em qualquer posição. */
export function estaMontado(cubo: Cubo): boolean {
  return FACES.every((face) => new Set(adesivosDaFace(cubo, face)).size === 1);
}

function girarPeca(peca: Peca, giro: Giro): Peca {
  const { x, y, z } = peca.orientacao;
  return {
    ...peca,
    orientacao: {
      x: girarVetor(x, giro),
      y: girarVetor(y, giro),
      z: girarVetor(z, giro),
    },
  };
}

function girarVetor(vetor: Vetor, { eixo, quartos }: Giro): Vetor {
  const umaVez = umQuarto(vetor, eixo);
  if (quartos === 1) return umaVez;
  const meiaVolta = umQuarto(umaVez, eixo);
  return quartos === 2 ? meiaVolta : umQuarto(meiaVolta, eixo);
}

function umQuarto({ x, y, z }: Vetor, eixo: Eixo): Vetor {
  switch (eixo) {
    case 'x':
      return { x, y: -z, z: y };
    case 'y':
      return { x: z, y, z: -x };
    case 'z':
      return { x: -y, y: x, z };
  }
}

function orientar(orientacao: Orientacao, vetor: Vetor): Vetor {
  return {
    x: noEixo(orientacao, vetor, 'x'),
    y: noEixo(orientacao, vetor, 'y'),
    z: noEixo(orientacao, vetor, 'z'),
  };
}

function noEixo({ x, y, z }: Orientacao, vetor: Vetor, eixo: Eixo): number {
  return x[eixo] * vetor.x + y[eixo] * vetor.y + z[eixo] * vetor.z;
}

function produtoEscalar(a: Vetor, b: Vetor): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

function limiteDoCubo(tamanho: number): number {
  return (tamanho - 1) / 2;
}

function sortearUm<Item>(itens: readonly Item[], sortear: () => number): Item {
  const item = itens[sortearIndice(itens.length, sortear)];
  if (item === undefined) throw new RangeError('Não há itens para sortear');
  return item;
}

function sortearIndice(quantidade: number, sortear: () => number): number {
  const sorteado = sortear();
  if (!(sorteado >= 0 && sorteado < 1)) throw new SorteioInvalidoError(sorteado);
  return Math.floor(sorteado * quantidade);
}

/** Reduz qualquer soma de quartos de volta a um giro só, ou nulo se ela volta ao início. */
export function reduzirQuartos(quartos: number): Quartos | null {
  return GIRO_DOS_QUARTOS[((quartos % 4) + 4) % 4] ?? null;
}
