import {
  RECUSAS,
  type Credencial,
  type LugarNoRanking,
  type RankingDoNivel,
  type TempoNoRanking,
} from '../domain/ranking';
import {
  RecusadoError,
  SemContatoError,
  type ServidorDoRanking,
} from '../services/participacaoNoRanking';
import { lerCampos } from '../shared/lerCampos';

type Buscar = (endereco: string, opcoes: RequestInit) => Promise<Response>;
type Campos = ReadonlyMap<string, unknown>;

interface Pedido {
  readonly credencial?: Credencial | null;
  readonly corpo?: object;
  readonly espera?: number;
}

const API = '/api/v1';
const ESPERA_MS = 10_000;
/** O jogador está parado olhando: depois disso, melhor um cubo que não vale para o ranking. */
const ESPERA_DO_CUBO_MS = 3_000;
const PEDIDOS_DEMAIS = 429;
const FALHA_DO_SERVIDOR = 500;

/** Fala com o servidor do ranking. Nada que ele responde é usado sem conferir. */
export function criarRankingNaInternet(buscar: Buscar): ServidorDoRanking {
  const pedir = async (metodo: string, rota: string, pedido: Pedido = {}): Promise<Campos> => {
    const { resposta, texto } = await buscarTexto(buscar, `${API}${rota}`, metodo, pedido);
    const campos = texto === '' ? new Map<string, unknown>() : interpretar(texto);
    if (resposta.ok) return campos;
    const { status } = resposta;
    const motivo = RECUSAS.find((cada) => cada === campos.get('recusa'));
    if (!motivo || status === PEDIDOS_DEMAIS || status >= FALHA_DO_SERVIDOR) {
      throw new SemContatoError(`o servidor respondeu ${status}`);
    }
    throw new RecusadoError(motivo);
  };
  return {
    entrar: async (apelido) => {
      const campos = await pedir('POST', '/jogadores', { corpo: { apelido } });
      return { id: lerTexto(campos, 'id'), chave: lerTexto(campos, 'chave') };
    },
    renomear: async (credencial, apelido) => {
      await pedir('PUT', '/jogadores/eu', { credencial, corpo: { apelido } });
    },
    sair: async (credencial) => {
      await pedir('DELETE', '/jogadores/eu', { credencial });
    },
    abrirPartida: async (credencial, nivel) => {
      const espera = ESPERA_DO_CUBO_MS;
      const campos = await pedir('POST', '/partidas', { credencial, corpo: { nivel }, espera });
      return {
        partida: lerTexto(campos, 'partida'),
        embaralhamento: lerTexto(campos, 'embaralhamento'),
      };
    },
    enviar: async (credencial, { partida, giros, tempo }) => {
      const corpo = { partida, giros, tempo };
      const campos = await pedir('POST', '/vitorias', { credencial, corpo });
      return { lugar: lerNumero(campos, 'lugar'), recorde: lerNumero(campos, 'recorde') };
    },
    buscarRanking: async (credencial) =>
      lerLista(await pedir('GET', '/ranking', { credencial }), 'niveis').map(lerNivel),
  };
}

async function buscarTexto(
  buscar: Buscar,
  endereco: string,
  method: string,
  { credencial, corpo, espera = ESPERA_MS }: Pedido,
): Promise<{ resposta: Response; texto: string }> {
  const headers = {
    ...(credencial && { Authorization: `Bearer ${credencial.id}.${credencial.chave}` }),
    ...(corpo && { 'Content-Type': 'application/json' }),
  };
  try {
    const resposta = await buscar(endereco, {
      method,
      headers,
      body: corpo ? JSON.stringify(corpo) : null,
      cache: 'no-store',
      signal: AbortSignal.timeout(espera),
    });
    return { resposta, texto: await resposta.text() };
  } catch (erro) {
    throw new SemContatoError('o pedido não chegou ou demorou demais', { cause: erro });
  }
}

function interpretar(texto: string): Campos {
  try {
    const campos = lerCampos(JSON.parse(texto));
    if (campos) return campos;
  } catch (erro) {
    throw new SemContatoError('a resposta não é do ranking', { cause: erro });
  }
  throw new SemContatoError('a resposta não é do ranking');
}

function lerNivel(valor: unknown): RankingDoNivel {
  const campos = exigirCampos(valor);
  const meu = campos.get('meu');
  return {
    nivel: lerTexto(campos, 'nivel'),
    melhores: lerLista(campos, 'melhores').map((tempo) => lerTempo(exigirCampos(tempo))),
    meu: meu === null ? null : lerLugar(exigirCampos(meu)),
  };
}

function lerLugar(campos: Campos): LugarNoRanking {
  return { lugar: lerNumero(campos, 'lugar'), ...lerTempo(campos) };
}

function lerTempo(campos: Campos): TempoNoRanking {
  return { apelido: lerTexto(campos, 'apelido'), tempo: lerNumero(campos, 'tempo') };
}

function exigirCampos(valor: unknown): Campos {
  const campos = lerCampos(valor);
  if (!campos) throw new SemContatoError('falta um objeto na resposta');
  return campos;
}

function lerLista(campos: Campos, nome: string): unknown[] {
  const valor = campos.get(nome);
  if (!Array.isArray(valor)) throw new SemContatoError(`falta a lista "${nome}" na resposta`);
  return valor;
}

function lerTexto(campos: Campos, nome: string): string {
  const valor = campos.get(nome);
  if (typeof valor !== 'string') throw new SemContatoError(`falta "${nome}" na resposta`);
  return valor;
}

function lerNumero(campos: Campos, nome: string): number {
  const valor = campos.get(nome);
  if (typeof valor !== 'number') throw new SemContatoError(`falta "${nome}" na resposta`);
  return valor;
}
