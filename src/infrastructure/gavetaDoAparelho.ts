import { ArmazenamentoIndisponivelError } from '../services/armazenamento';

export type Armazenamento = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** Um conteúdo do jogo guardado no aparelho. Toda falha vira ArmazenamentoIndisponivelError. */
export interface Gaveta {
  /** Os campos guardados, ainda sem conferir os valores, ou nulo se nunca guardou nada. */
  ler(): ReadonlyMap<string, unknown> | null;
  guardar(conteudo: object): void;
  esvaziar(): void;
}

/** `abrir` é chamada a cada uso, porque só ler `localStorage` já pode lançar erro. */
export function criarGaveta(abrir: () => Armazenamento, chave: string): Gaveta {
  return {
    ler: () => traduzirFalha(() => interpretar(abrir().getItem(chave))),
    guardar: (conteudo) => traduzirFalha(() => abrir().setItem(chave, JSON.stringify(conteudo))),
    esvaziar: () => traduzirFalha(() => abrir().removeItem(chave)),
  };
}

export function lerCampos(valor: unknown): ReadonlyMap<string, unknown> | null {
  const temCampos = typeof valor === 'object' && valor !== null && !Array.isArray(valor);
  return temCampos ? new Map<string, unknown>(Object.entries(valor)) : null;
}

function interpretar(guardado: string | null): ReadonlyMap<string, unknown> | null {
  if (guardado === null) return null;
  const campos = lerCampos(JSON.parse(guardado));
  if (!campos) throw new ArmazenamentoIndisponivelError('o conteúdo guardado não é do jogo');
  return campos;
}

function traduzirFalha<Valor>(acao: () => Valor): Valor {
  try {
    return acao();
  } catch (erro) {
    if (erro instanceof ArmazenamentoIndisponivelError) throw erro;
    const motivo = erro instanceof Error ? erro.message : 'erro desconhecido';
    throw new ArmazenamentoIndisponivelError(motivo, { cause: erro });
  }
}
