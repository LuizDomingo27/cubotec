import {
  limparApelido,
  MAXIMO_DE_JOGADORES,
  type Jogador,
  type Jogadores,
} from '../domain/jogadores';
import { ArmazenamentoIndisponivelError } from '../services/armazenamento';
import type { RepositorioDeJogadores } from '../services/servicoDeJogadores';
import { lerCampos } from '../shared/lerCampos';
import { criarGaveta, type Armazenamento } from './gavetaDoAparelho';

/** O número no fim é a versão do formato: mudar o formato exige outra chave. */
const CHAVE = 'cubotec:jogadores:1';
/** O identificador vira parte da chave do progresso. */
const IDENTIFICADOR = /^[\w-]{1,40}$/;

export function criarJogadoresNoAparelho(abrir: () => Armazenamento): RepositorioDeJogadores {
  const gaveta = criarGaveta(abrir, CHAVE);
  return {
    carregar: () => {
      const guardado = gaveta.ler();
      return guardado && interpretar(guardado);
    },
    salvar: (jogadores) => gaveta.guardar(jogadores),
  };
}

/** O conteúdo pode ter sido alterado fora do jogo: só passa jogador válido. */
function interpretar(guardado: ReadonlyMap<string, unknown>): Jogadores {
  const itens: unknown = guardado.get('lista');
  const validos = (Array.isArray(itens) ? itens : []).flatMap(lerJogador);
  const lista = validos
    .filter(({ id }, indice) => validos.findIndex((outro) => outro.id === id) === indice)
    .slice(0, MAXIMO_DE_JOGADORES);
  const [primeiro] = lista;
  if (!primeiro) throw new ArmazenamentoIndisponivelError('não há jogadores no conteúdo guardado');
  const atual = lista.find(({ id }) => id === guardado.get('atual')) ?? primeiro;
  return { atual: atual.id, lista };
}

function lerJogador(item: unknown): Jogador[] {
  const campos = lerCampos(item);
  const id = campos?.get('id');
  const digitado = campos?.get('apelido');
  if (typeof id !== 'string' || typeof digitado !== 'string') return [];
  const apelido = limparApelido(digitado);
  return IDENTIFICADOR.test(id) && apelido !== '' ? [{ id, apelido }] : [];
}
