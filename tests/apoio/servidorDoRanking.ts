import { DatabaseSync } from 'node:sqlite';
import { criarServidorDoRanking } from '../../servidor/criarServidor';
import { escreverGiros, lerGiros } from '../../src/domain/notacao';
import { montarPorOutroCaminho } from './montagem';
import { nivelDoTamanho } from './niveis';
import { sorteioComSemente } from './sorteio';

const ORIGEM = 'https://jogo.test';

export interface RespostaDoServidor {
  readonly status: number;
  readonly corpo: Record<string, unknown>;
  readonly cabecalhos: Headers;
}

interface Pedido {
  readonly credencial?: string;
  readonly corpo?: unknown;
}

/** O servidor de verdade, sobre um SQLite em memória e com um relógio parado. */
export class ServidorDeTeste {
  readonly relogio = { agora: 1_000_000 };
  /** O que o servidor registrou, com a operação em que aconteceu. */
  readonly registros: [operacao: string, erro: unknown][] = [];
  readonly banco = new DatabaseSync(':memory:');
  readonly atender = criarServidorDoRanking({
    banco: {
      consultar: (sql, ...valores) => this.banco.prepare(sql).all(...valores),
      transacao: (acao) => {
        this.banco.exec('BEGIN');
        try {
          const resultado = acao();
          this.banco.exec('COMMIT');
          return resultado;
        } catch (erro) {
          this.banco.exec('ROLLBACK');
          throw erro;
        }
      },
    },
    agora: () => this.relogio.agora,
    sortear: sorteioComSemente(11),
    registrar: (operacao, erro) => this.registros.push([operacao, erro]),
  });

  async pedir(rota: string, { credencial, corpo }: Pedido = {}): Promise<RespostaDoServidor> {
    const [method = '', caminho = ''] = rota.split(' ');
    const headers = new Headers();
    if (credencial) headers.set('Authorization', `Bearer ${credencial}`);
    if (corpo !== undefined) headers.set('Content-Type', 'application/json');
    const resposta = await this.atender(
      new Request(`${ORIGEM}/api/v1${caminho}`, {
        method,
        headers,
        ...(corpo !== undefined && { body: JSON.stringify(corpo) }),
      }),
    );
    const texto = await resposta.text();
    return {
      status: resposta.status,
      // O `as` é porque JSON.parse não tem tipo. Se o formato mudar, o teste falha.
      corpo: (texto ? JSON.parse(texto) : {}) as Record<string, unknown>,
      cabecalhos: resposta.headers,
    };
  }

  /** Entra no ranking e devolve a credencial. */
  async entrar(apelido: string): Promise<string> {
    const { corpo } = await this.pedir('POST /jogadores', { corpo: { apelido } });
    return `${String(corpo['id'])}.${String(corpo['chave'])}`;
  }

  async abrirPartida(credencial: string, tamanho = 2) {
    const nivel = nivelDoTamanho(tamanho).id;
    const { corpo } = await this.pedir('POST /partidas', { credencial, corpo: { nivel } });
    const embaralhamento = lerGiros(String(corpo['embaralhamento']), tamanho);
    if (!embaralhamento) throw new Error('O servidor devolveu um embaralhamento inválido');
    return {
      partida: corpo['partida'],
      giros: escreverGiros(montarPorOutroCaminho(embaralhamento, tamanho)),
    };
  }

  /** Joga uma partida inteira, que dura `tempo`. */
  async vencer(credencial: string, tempo: number, tamanho = 2): Promise<RespostaDoServidor> {
    const vitoria = await this.abrirPartida(credencial, tamanho);
    this.relogio.agora += tempo;
    return this.pedir('POST /vitorias', { credencial, corpo: { ...vitoria, tempo } });
  }

  async rankingDo2x2(credencial?: string) {
    const { corpo } = await this.pedir('GET /ranking', credencial ? { credencial } : {});
    // O `as` é pelo mesmo motivo do de `pedir`.
    const [primeiro] = corpo['niveis'] as { melhores: unknown[]; meu: unknown }[];
    if (!primeiro) throw new Error('O ranking veio sem níveis');
    return primeiro;
  }
}
