export type Linha = Readonly<Record<string, unknown>>;

/** O SQLite que guarda o ranking: o da Cloudflare no site e um em memória nos testes. */
export interface Banco {
  /** Um comando só, com os valores no lugar de cada `?`. */
  consultar(sql: string, ...valores: (string | number)[]): Linha[];
  /** Desfaz tudo se a ação lançar erro. */
  transacao(acao: () => void): void;
}

export function lerTexto(linha: Linha, coluna: string): string {
  const valor = linha[coluna];
  if (typeof valor !== 'string') throw new TypeError(`A coluna ${coluna} não é um texto`);
  return valor;
}

export function lerNumero(linha: Linha, coluna: string): number {
  const valor = linha[coluna];
  if (typeof valor !== 'number') throw new TypeError(`A coluna ${coluna} não é um número`);
  return valor;
}
