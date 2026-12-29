import { RecusaError } from '../domain/recusa';
import type { ServicoDoRanking } from '../services/servicoDoRanking';
import { lerCorpo, lerCredencial, lerInteiroDe, lerTextoDe } from './pedido';
import { recusar, responder, responderVazio } from './resposta';

type Rota = (pedido: Request) => Response | Promise<Response>;
type Rotas = readonly (readonly [operacao: string, rota: Rota])[];
type QuemPede = (pedido: Request) => Promise<string>;
/** Guarda o erro onde só o dono do servidor vê. */
export type Registrar = (operacao: string, erro: unknown) => void;

const CRIADO = 201;

/** Atende os pedidos do jogo. O que não for RecusaError vira erro 500. */
export function criarAtendimento(
  servico: ServicoDoRanking,
  registrar: Registrar,
): (pedido: Request) => Promise<Response> {
  const quemPede = (pedido: Request) => servico.identificar(lerCredencial(pedido));
  const rotas: ReadonlyMap<string, Rota> = new Map([
    ...rotasDosJogadores(servico, quemPede),
    ...rotasDasPartidas(servico, quemPede),
  ]);
  return async (pedido) => {
    const operacao = `${pedido.method} ${new URL(pedido.url).pathname}`;
    try {
      const rota = rotas.get(operacao);
      return rota ? await rota(pedido) : recusar('rota');
    } catch (erro) {
      const recusado = erro instanceof RecusaError;
      // Sem o registro, uma vitória de verdade recusada por engano não deixaria pista.
      if (!recusado || erro.motivo === 'fraude') registrar(operacao, erro);
      return recusar(recusado ? erro.motivo : 'falha');
    }
  };
}

function rotasDosJogadores(servico: ServicoDoRanking, quemPede: QuemPede): Rotas {
  return [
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
  ];
}

function rotasDasPartidas(servico: ServicoDoRanking, quemPede: QuemPede): Rotas {
  return [
    ['GET /api/v1/saude', () => responderVazio()],
    [
      'GET /api/v1/ranking',
      async (pedido) => {
        // Quem não participa também pode ver, e quem participa vê o próprio lugar.
        const participa = pedido.headers.has('Authorization');
        return responder({ niveis: servico.ranking(participa ? await quemPede(pedido) : null) });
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
        const vitoria = {
          partida: lerTextoDe(corpo, 'partida'),
          giros: lerTextoDe(corpo, 'giros'),
          tempo: lerInteiroDe(corpo, 'tempo'),
        };
        return responder(servico.concluir(jogador, vitoria));
      },
    ],
  ];
}
