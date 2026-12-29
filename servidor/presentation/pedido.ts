import type { Credencial } from '../../src/domain/ranking';
import { lerCampos } from '../../src/shared/lerCampos';
import { RecusaError } from '../domain/recusa';

/** Cabe a maior partida aceita, de 5.000 giros com 3 letras cada, e sobra. */
const MAIOR_CORPO = 20_000;
const CREDENCIAL = /^Bearer ([0-9a-f]{48})\.([0-9a-f]{48})$/;

/** Nulo se o pedido veio sem credencial ou com uma fora do formato. */
export function lerCredencial(pedido: Request): Credencial | null {
  const [, id, chave] = CREDENCIAL.exec(pedido.headers.get('Authorization') ?? '') ?? [];
  return id && chave ? { id, chave } : null;
}

/** Lança RecusaError se o corpo não for um objeto JSON de tamanho razoável. */
export async function lerCorpo(pedido: Request): Promise<ReadonlyMap<string, unknown>> {
  // Outro site só consegue mandar JSON depois de pedir licença, e este servidor não dá.
  if (!/^application\/json\b/i.test(pedido.headers.get('Content-Type') ?? '')) {
    throw new RecusaError('pedido', 'O corpo precisa ser JSON');
  }
  const campos = lerCampos(interpretar(await lerTextoCurto(pedido)));
  if (!campos) throw new RecusaError('pedido', 'O corpo precisa ser um objeto');
  return campos;
}

export function lerTextoDe(campos: ReadonlyMap<string, unknown>, nome: string): string {
  const valor = campos.get(nome);
  if (typeof valor !== 'string') throw new RecusaError('pedido', `Falta o texto "${nome}"`);
  return valor;
}

export function lerInteiroDe(campos: ReadonlyMap<string, unknown>, nome: string): number {
  const valor = campos.get(nome);
  if (typeof valor !== 'number' || !Number.isSafeInteger(valor) || valor < 0) {
    throw new RecusaError('pedido', `Falta o número inteiro "${nome}"`);
  }
  return valor;
}

/** Para de ler no limite, em vez de guardar na memória tudo o que mandarem. */
async function lerTextoCurto({ body }: Request): Promise<string> {
  if (!body) return '';
  const leitor = new TextDecoder();
  let texto = '';
  let tamanho = 0;
  for await (const pedaco of body) {
    tamanho += pedaco.byteLength;
    if (tamanho > MAIOR_CORPO) throw new RecusaError('pedido', 'O corpo é grande demais');
    texto += leitor.decode(pedaco, { stream: true });
  }
  return texto + leitor.decode();
}

function interpretar(texto: string): unknown {
  try {
    return JSON.parse(texto);
  } catch (erro) {
    if (!(erro instanceof SyntaxError)) throw erro;
    throw new RecusaError('pedido', 'O corpo não é um JSON válido');
  }
}
