import { PRIMEIRO_JOGADOR } from '../domain/jogadores';
import { NIVEIS } from '../domain/niveis';
import type { RepositorioDeProgresso } from '../services/servicoDeProgresso';
import { criarGaveta, type Armazenamento } from './gavetaDoAparelho';

/** O número no fim é a versão do formato: mudar o formato exige outra chave. */
const CHAVE = 'cubotec:progresso:1';

export function criarProgressoNoAparelho(
  abrir: () => Armazenamento,
  jogador: string,
): RepositorioDeProgresso {
  // A versão 0.1.0 só tinha um jogador e usava a chave pura: os tempos dela seguem valendo.
  const chave = jogador === PRIMEIRO_JOGADOR.id ? CHAVE : `${CHAVE}:${jogador}`;
  const gaveta = criarGaveta(abrir, chave);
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
    apagar: () => gaveta.esvaziar(),
  };
}

function ehRecorde(valor: unknown): valor is number | null {
  return valor === null || (typeof valor === 'number' && Number.isFinite(valor) && valor > 0);
}
