import type { Recusa } from '../../src/domain/ranking';

const STATUS_DA_RECUSA: Readonly<Record<Recusa, number>> = {
  pedido: 400,
  inscricao: 401,
  partida: 404,
  rota: 404,
  apelido: 422,
  fraude: 422,
  limite: 429,
  falha: 500,
};
const SEM_CONTEUDO = 204;
/** O _headers do site só vale para os arquivos: aqui os cabeçalhos vão à mão. */
const CABECALHOS = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };

export function responder(corpo: object, status = 200): Response {
  return Response.json(corpo, { status, headers: CABECALHOS });
}

export function responderVazio(): Response {
  return new Response(null, { status: SEM_CONTEUDO, headers: CABECALHOS });
}

/** Só o motivo: o detalhe fica no servidor. */
export function recusar(motivo: Recusa): Response {
  return responder({ recusa: motivo }, STATUS_DA_RECUSA[motivo]);
}
