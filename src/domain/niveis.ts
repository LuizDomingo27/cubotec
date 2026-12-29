import { COLECOES, type Colecao } from './colecoes';

export interface Nivel {
  /** Identifica o nível nos recordes salvos: não pode mudar depois de publicado. */
  readonly id: string;
  readonly tamanho: number;
  readonly numero: number;
  /** Quantidade de giros do embaralhamento. */
  readonly giros: number;
  readonly colecao: Colecao;
}

/** Giros do embaralhamento de cada nível. Em cada tamanho, há um nível por coleção. */
const GIROS_POR_TAMANHO = [
  { tamanho: 2, giros: [1, 2, 3, 4, 5, 6, 8, 11] },
  { tamanho: 3, giros: [1, 2, 3, 4, 6, 8, 12, 20] },
  { tamanho: 4, giros: [1, 2, 3, 4, 6, 10, 16, 40] },
  { tamanho: 5, giros: [1, 2, 3, 4, 6, 12, 20, 60] },
] as const;

/** O nível Mestre é opcional: quem libera o próximo tamanho é o que vem antes dele. */
const MESTRE = COLECOES.length;
const LIBERA_O_PROXIMO_TAMANHO = MESTRE - 1;

export const TAMANHOS: readonly number[] = GIROS_POR_TAMANHO.map(({ tamanho }) => tamanho);

export const NIVEIS: readonly Nivel[] = GIROS_POR_TAMANHO.flatMap(({ tamanho, giros }) =>
  giros.map((quantidade, indice) => criarNivel(tamanho, indice + 1, quantidade)),
);

export function buscarNivel(id: string): Nivel | null {
  return NIVEIS.find((nivel) => nivel.id === id) ?? null;
}

export function niveisDoTamanho(tamanho: number): readonly Nivel[] {
  return NIVEIS.filter((nivel) => nivel.tamanho === tamanho);
}

/** O último nível do tamanho, com o embaralhamento completo. */
export function ehMestre({ numero }: Nivel): boolean {
  return numero === MESTRE;
}

/** O nível que precisa ser montado antes deste, ou nulo no primeiro do jogo. */
export function nivelQueLibera({ tamanho, numero }: Nivel): Nivel | null {
  return buscarNivel(
    numero === 1
      ? idDoNivel(tamanho - 1, LIBERA_O_PROXIMO_TAMANHO)
      : idDoNivel(tamanho, numero - 1),
  );
}

/** Para onde ir depois de montar este: os níveis que ele libera ou, no Mestre, o que vem a seguir. */
export function proximosNiveis(nivel: Nivel): readonly Nivel[] {
  const liberados = NIVEIS.filter((outro) => nivelQueLibera(outro) === nivel);
  if (liberados.length > 0) return liberados;
  return NIVEIS.slice(NIVEIS.indexOf(nivel) + 1).slice(0, 1);
}

function criarNivel(tamanho: number, numero: number, giros: number): Nivel {
  const colecao = COLECOES[numero - 1];
  if (!colecao) throw new Error(`Falta a coleção do nível ${numero}`);
  return { id: idDoNivel(tamanho, numero), tamanho, numero, giros, colecao };
}

function idDoNivel(tamanho: number, numero: number): string {
  return `${tamanho}x${tamanho}-${numero}`;
}
