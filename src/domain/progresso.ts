import { ehMestre, NIVEIS, nivelQueLibera, type Nivel } from './niveis';

/**
 * Os níveis já montados, pelo identificador. O valor é o recorde em milissegundos,
 * ou nulo se o nível só foi montado com dica.
 */
export type Progresso = ReadonlyMap<string, number | null>;

export interface Resultado {
  /** Duração da partida em milissegundos. */
  readonly tempo: number;
  readonly usouDica: boolean;
}

export interface Vitoria {
  readonly progresso: Progresso;
  readonly novoRecorde: boolean;
}

export const PROGRESSO_VAZIO: Progresso = new Map();

export function estaLiberado(progresso: Progresso, nivel: Nivel): boolean {
  const anterior = nivelQueLibera(nivel);
  return !anterior || progresso.has(anterior.id);
}

/** O primeiro nível ainda não montado. Os Mestres, opcionais, ficam para depois dos outros. */
export function nivelSugerido(progresso: Progresso): Nivel {
  const faltam = NIVEIS.filter(({ id }) => !progresso.has(id));
  const sugerido = faltam.find((nivel) => !ehMestre(nivel)) ?? faltam[0] ?? NIVEIS.at(-1);
  if (!sugerido) throw new Error('O jogo está sem níveis');
  return sugerido;
}

/** Fica com os níveis dos dois e com o menor tempo de cada um. */
export function juntarProgressos(um: Progresso, outro: Progresso): Progresso {
  const juntos = new Map(um);
  for (const [id, tempo] of outro) {
    const conhecido = juntos.get(id) ?? null;
    juntos.set(id, conhecido === null || (tempo !== null && tempo < conhecido) ? tempo : conhecido);
  }
  return juntos;
}

/** A partida com dica conta como nível montado, mas não vale recorde. */
export function registrarVitoria(
  progresso: Progresso,
  { id }: Nivel,
  { tempo, usouDica }: Resultado,
): Vitoria {
  const recorde = progresso.get(id) ?? null;
  const novoRecorde = !usouDica && (recorde === null || tempo < recorde);
  return {
    novoRecorde,
    progresso: new Map(progresso).set(id, novoRecorde ? tempo : recorde),
  };
}
