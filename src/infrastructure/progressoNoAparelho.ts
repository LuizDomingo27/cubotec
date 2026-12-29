import { NIVEIS } from '../domain/niveis';
import type { Progresso } from '../domain/progresso';
import {
  ProgressoIndisponivelError,
  type RepositorioDeProgresso,
} from '../services/servicoDeProgresso';

export type Armazenamento = Pick<Storage, 'getItem' | 'setItem'>;

/** O número no fim é a versão do formato: mudar o formato exige outra chave. */
const CHAVE = 'cubotec:progresso:1';

/** `abrir` é chamada a cada uso, porque só ler `localStorage` já pode lançar erro. */
export function criarProgressoNoAparelho(abrir: () => Armazenamento): RepositorioDeProgresso {
  return {
    carregar: () => traduzirFalha(() => interpretar(abrir().getItem(CHAVE))),
    salvar: (progresso) =>
      traduzirFalha(() => abrir().setItem(CHAVE, JSON.stringify(Object.fromEntries(progresso)))),
  };
}

function traduzirFalha<Valor>(acao: () => Valor): Valor {
  try {
    return acao();
  } catch (erro) {
    if (erro instanceof ProgressoIndisponivelError) throw erro;
    const motivo = erro instanceof Error ? erro.message : 'erro desconhecido';
    throw new ProgressoIndisponivelError(motivo, { cause: erro });
  }
}

/** O conteúdo pode ter sido alterado fora do jogo: só passa o que é nível e tempo válidos. */
function interpretar(guardado: string | null): Progresso {
  if (guardado === null) return new Map();
  const lido: unknown = JSON.parse(guardado);
  if (typeof lido !== 'object' || lido === null || Array.isArray(lido)) {
    throw new ProgressoIndisponivelError('o conteúdo guardado não é uma lista de níveis');
  }
  const tempos = new Map<string, unknown>(Object.entries(lido));
  return new Map(
    NIVEIS.flatMap(({ id }) => {
      const tempo = tempos.get(id);
      return ehRecorde(tempo) ? [[id, tempo] as const] : [];
    }),
  );
}

function ehRecorde(valor: unknown): valor is number | null {
  return valor === null || (typeof valor === 'number' && Number.isFinite(valor) && valor > 0);
}
