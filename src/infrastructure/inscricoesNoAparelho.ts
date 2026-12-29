import type { Inscricao, RepositorioDeInscricoes } from '../services/participacaoNoRanking';
import { lerCampos } from '../shared/lerCampos';
import { criarGaveta, type Armazenamento } from './gavetaDoAparelho';

/** O número no fim é a versão do formato: mudar o formato exige outra chave. */
const CHAVE = 'cubotec:ranking:1';

export function criarInscricoesNoAparelho(abrir: () => Armazenamento): RepositorioDeInscricoes {
  const gaveta = criarGaveta(abrir, CHAVE);
  return {
    // O conteúdo pode ter sido alterado fora do jogo: só passa inscrição completa.
    carregar: () =>
      new Map(
        [...(gaveta.ler() ?? [])].flatMap(([jogador, valor]) => {
          const inscricao = lerInscricao(valor);
          return inscricao ? [[jogador, inscricao] as const] : [];
        }),
      ),
    salvar: (inscricoes) => gaveta.guardar(Object.fromEntries(inscricoes)),
  };
}

function lerInscricao(valor: unknown): Inscricao | null {
  const campos = lerCampos(valor);
  const [id, chave, apelidoVisto] = ['id', 'chave', 'apelidoVisto'].map((nome) =>
    campos?.get(nome),
  );
  if (typeof id !== 'string' || typeof chave !== 'string' || typeof apelidoVisto !== 'string') {
    return null;
  }
  return { id, chave, apelidoVisto, saindo: campos?.get('saindo') === true };
}
