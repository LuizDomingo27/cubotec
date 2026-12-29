import { RecusaError } from '../domain/recusa';
import type { ServicoDoRanking } from '../services/servicoDoRanking';
import { lerCorpo, lerCredencial, lerInteiroDe, lerTextoDe } from './pedido';
import { recusar, responder, responderVazio } from './resposta';

type Rota = (pedido: Request) => Response | Promise<Response>;

const CRIADO = 201;

/** Atende os pedidos do jogo. O que não for RecusaError vai para `registrar` e vira erro 500. */
export function criarAtendimento(
  servico: ServicoDoRanking,
  registrar: (erro: unknown) => void,
): (pedido: Request) => Promise<Response> {
  const rotas = criarRotas(servico);
  return async (pedido) => {
    try {
      const rota = rotas.get(`${pedido.method} ${new URL(pedido.url).pathname}`);
      return rota ? await rota(pedido) : recusar('rota');
    } catch (erro) {
      if (erro instanceof RecusaError) return recusar(erro.motivo);
      registrar(erro);
      return recusar('falha');
    }
  };
}

function criarRotas(servico: ServicoDoRanking): ReadonlyMap<string, Rota> {
  const quemPede = (pedido: Request) => servico.identificar(lerCredencial(pedido));
  return new Map<string, Rota>([
    ['GET /api/v1/saude', () => responderVazio()],
    [
      'GET /api/v1/ranking',
      async (pedido) => {
        // Quem não participa também pode ver, e quem participa vê o próprio lugar.
        const participa = pedido.headers.has('Authorization');
        const jogador = participa ? await quemPede(pedido) : null;
        return responder({ niveis: servico.ranking(jogador) });
      },
    ],
    [
      'POST /api/v1/jogadores',
      async (pedido) => {
        const apelido = lerTextoDe(await lerCorpo(pedido), 'apelido');
        return responder(await servico.entrar(apelido), CRIADO);
      },
    ],
    [
      'PUT /api/v1/jogadores/eu',
      async (pedido) => {
        const jogador = await quemPede(pedido);
        servico.renomear(jogador, lerTextoDe(await lerCorpo(pedido), 'apelido'));
        return responderVazio();
      },
    ],
    [
      'DELETE /api/v1/jogadores/eu',
      async (pedido) => {
        servico.sair(await quemPede(pedido));
        return responderVazio();
      },
    ],
    [
      'POST /api/v1/partidas',
      async (pedido) => {
        const jogador = await quemPede(pedido);
        const nivel = lerTextoDe(await lerCorpo(pedido), 'nivel');
        return responder(servico.abrirPartida(jogador, nivel), CRIADO);
      },
    ],
    [
      'POST /api/v1/vitorias',
      async (pedido) => {
        const jogador = await quemPede(pedido);
        const corpo = await lerCorpo(pedido);
        const jogada = {
          partida: lerTextoDe(corpo, 'partida'),
          giros: lerTextoDe(corpo, 'giros'),
          tempo: lerInteiroDe(corpo, 'tempo'),
        };
        return responder(servico.concluir(jogador, jogada));
      },
    ],
  ]);
}
