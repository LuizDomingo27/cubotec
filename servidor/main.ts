import type { DurableObjectId, DurableObjectState } from '@cloudflare/workers-types';
import { criarServidorDoRanking } from './criarServidor';
import { redeDe } from './presentation/rede';
import { recusar } from './presentation/resposta';

interface Ambiente {
  readonly RANKING: {
    idFromName(nome: string): DurableObjectId;
    get(id: DurableObjectId): { fetch(pedido: Request): Promise<Response> };
  };
  readonly LIMITE: { limit(pedido: { readonly key: string }): Promise<{ success: boolean }> };
}

/** Há um ranking só, para o mundo todo. O README usa este nome para apagar um apelido. */
const NOME_DO_RANKING = 'geral';
const TOTAL_DE_SORTEIOS = 2 ** 32;

/** O ranking e o banco dele, que a Cloudflare mantém em um lugar só. */
export class Ranking {
  readonly fetch: (pedido: Request) => Promise<Response>;

  constructor({ storage }: DurableObjectState) {
    this.fetch = criarServidorDoRanking({
      banco: {
        consultar: (sql, ...valores) => storage.sql.exec(sql, ...valores).toArray(),
        transacao: (acao) => storage.transactionSync(acao),
      },
      agora: Date.now,
      sortear: () => (crypto.getRandomValues(new Uint32Array(1))[0] ?? 0) / TOTAL_DE_SORTEIOS,
      registrar,
    });
  }
}

/** Só chega aqui o que não é arquivo do site. */
export default {
  async fetch(pedido: Request, { RANKING, LIMITE }: Ambiente): Promise<Response> {
    if (!new URL(pedido.url).pathname.startsWith('/api/')) return recusar('rota');
    try {
      const { success } = await LIMITE.limit({ key: redeDe(quemChama(pedido)) });
      if (!success) return recusar('limite');
      return await RANKING.get(RANKING.idFromName(NOME_DO_RANKING)).fetch(pedido);
    } catch (erro) {
      registrar(`${pedido.method} ${new URL(pedido.url).pathname}`, erro);
      return recusar('falha');
    }
  },
};

/** O endereço de rede só serve para contar pedidos no minuto: não é guardado. */
function quemChama(pedido: Request): string {
  return pedido.headers.get('CF-Connecting-IP') ?? 'desconhecido';
}

function registrar(operacao: string, erro: unknown): void {
  const detalhe = erro instanceof Error ? (erro.stack ?? erro.message) : String(erro);
  // eslint-disable-next-line no-console -- é assim que um Worker escreve no registro da Cloudflare.
  console.error({ operacao, detalhe });
}
