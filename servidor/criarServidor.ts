import type { Banco } from './infrastructure/banco';
import { cofre } from './infrastructure/cofre';
import { criarRankingNoBanco } from './infrastructure/rankingNoBanco';
import { criarAtendimento, type Registrar } from './presentation/atender';
import { ServicoDoRanking } from './services/servicoDoRanking';

interface Ambiente {
  readonly banco: Banco;
  readonly agora: () => number;
  readonly sortear: () => number;
  readonly registrar: Registrar;
}

/** Liga as camadas do servidor. O que muda entre o site e os testes vem de fora. */
export function criarServidorDoRanking(ambiente: Ambiente): (pedido: Request) => Promise<Response> {
  const { banco, agora, sortear, registrar } = ambiente;
  const repositorio = criarRankingNoBanco(banco);
  return criarAtendimento(new ServicoDoRanking({ repositorio, cofre, agora, sortear }), registrar);
}
