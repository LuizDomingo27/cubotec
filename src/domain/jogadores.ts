export interface Jogador {
  /** Identifica o progresso guardado: não muda com o apelido. */
  readonly id: string;
  readonly apelido: string;
}

/** Os jogadores do aparelho. Sempre há pelo menos um, e um deles é o que está jogando. */
export interface Jogadores {
  /** O identificador de quem está jogando. */
  readonly atual: string;
  readonly lista: readonly Jogador[];
}

export type ProblemaNoApelido = 'vazio' | 'repetido';

export class UltimoJogadorError extends Error {
  constructor() {
    super('O aparelho precisa ter pelo menos um jogador');
    this.name = 'UltimoJogadorError';
  }
}

export const MAIOR_APELIDO = 16;
export const MAXIMO_DE_JOGADORES = 10;

export const PRIMEIRO_JOGADOR: Jogador = { id: '1', apelido: 'Jogador 1' };
export const JOGADORES_INICIAIS: Jogadores = {
  atual: PRIMEIRO_JOGADOR.id,
  lista: [PRIMEIRO_JOGADOR],
};

/** Caracteres de controle e os invisíveis que trocam a ordem ou escondem o texto. */
const INVISIVEIS = /[\p{Cc}\u200B\u200E\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/gu;

export function jogadorAtual({ atual, lista }: Jogadores): Jogador {
  return lista.find(({ id }) => id === atual) ?? lista[0] ?? PRIMEIRO_JOGADOR;
}

export function adicionarJogador({ lista }: Jogadores, novo: Jogador): Jogadores {
  return { atual: novo.id, lista: [...lista, novo] };
}

export function escolherJogador(jogadores: Jogadores, escolhido: string): Jogadores {
  const existe = jogadores.lista.some(({ id }) => id === escolhido);
  return existe ? { ...jogadores, atual: escolhido } : jogadores;
}

export function renomearJogador(jogadores: Jogadores, quem: string, apelido: string): Jogadores {
  const lista = jogadores.lista.map((jogador) =>
    jogador.id === quem ? { ...jogador, apelido } : jogador,
  );
  return { ...jogadores, lista };
}

/** Lança UltimoJogadorError se não sobrar ninguém. */
export function removerJogador({ atual, lista }: Jogadores, quem: string): Jogadores {
  const ficam = lista.filter(({ id }) => id !== quem);
  const [primeiro] = ficam;
  if (!primeiro) throw new UltimoJogadorError();
  return { atual: atual === quem ? primeiro.id : atual, lista: ficam };
}

/** Tira espaços sobrando e caracteres invisíveis, e corta no tamanho máximo. */
export function limparApelido(digitado: string): string {
  const visivel = digitado.replace(/\s+/g, ' ').replace(INVISIVEIS, '').trim();
  return [...visivel].slice(0, MAIOR_APELIDO).join('').trim();
}

/** Confere um apelido já limpo. `dono` é quem está mudando o próprio apelido. */
export function problemaNoApelido(
  { lista }: Jogadores,
  apelido: string,
  dono?: string,
): ProblemaNoApelido | null {
  if (apelido === '') return 'vazio';
  const igual = (outro: string) => outro.toLowerCase() === apelido.toLowerCase();
  return lista.some((jogador) => jogador.id !== dono && igual(jogador.apelido)) ? 'repetido' : null;
}
