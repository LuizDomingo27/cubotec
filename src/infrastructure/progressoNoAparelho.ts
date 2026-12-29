import { PRIMEIRO_JOGADOR } from '../domain/jogadores';
import { NIVEIS } from '../domain/niveis';
import type { RepositorioDeProgresso } from '../services/servicoDeProgresso';
import { criarGaveta, type Armazenamento } from './gavetaDoAparelho';

/**
 * O número no fim é a versão do formato: mudar o formato exige outra chave. A versão 1
 * tinha 32 níveis, e os tempos dela são de cubos com poucos giros: não servem para estes.
 */
const CHAVE = 'cubotec:progresso:2';
const CHAVE_ANTIGA = 'cubotec:progresso:1';

export function criarProgressoNoAparelho(
  abrir: () => Armazenamento,
  jogador: string,
): RepositorioDeProgresso {
  const gaveta = criarGaveta(abrir, `${CHAVE}:${jogador}`);
  // Na versão 1, o primeiro jogador ficava na chave pura.
  const ehOPrimeiro = jogador === PRIMEIRO_JOGADOR.id;
  const antiga = criarGaveta(abrir, ehOPrimeiro ? CHAVE_ANTIGA : `${CHAVE_ANTIGA}:${jogador}`);
  return {
    carregar: () => {
      const tempos = gaveta.ler();
      // O conteúdo pode ter sido alterado fora do jogo: só passa o que é nível e tempo válidos.
      return new Map(
        NIVEIS.flatMap(({ id }) => {
          const tempo = tempos?.get(id);
          return ehRecorde(tempo) ? [[id, tempo] as const] : [];
        }),
      );
    },
    salvar: (progresso) => gaveta.guardar(Object.fromEntries(progresso)),
    apagar: () => {
      gaveta.esvaziar();
      antiga.esvaziar();
    },
  };
}

function ehRecorde(valor: unknown): valor is number | null {
  return valor === null || (typeof valor === 'number' && Number.isFinite(valor) && valor > 0);
}
