import { describe, expect, it } from 'vitest';
import type { Jogador } from '../../src/domain/jogadores';
import { escreverGiros } from '../../src/domain/notacao';
import type { Armazenamento } from '../../src/infrastructure/gavetaDoAparelho';
import { criarInscricoesNoAparelho } from '../../src/infrastructure/inscricoesNoAparelho';
import { criarRankingNaInternet } from '../../src/infrastructure/rankingNaInternet';
import { ParticipacaoNoRanking } from '../../src/services/participacaoNoRanking';
import { montarPorOutroCaminho } from '../apoio/montagem';
import { nivelDoTamanho } from '../apoio/niveis';
import { ServidorDeTeste } from '../apoio/servidorDoRanking';

const LUIZ: Jogador = { id: '1', apelido: 'Luiz' };
const BIA: Jogador = { id: '2', apelido: 'Bia' };

describe('participação no ranking', () => {
  it('só participa quem pediu, e a próxima visita se lembra', async () => {
    const aparelho = new Aparelho();
    const ranking = aparelho.abrir();
    expect(ranking.ver().size).toBe(0);
    expect(await ranking.entrar(LUIZ)).toBe('entrou');
    expect([...ranking.ver()]).toEqual(['1']);
    expect([...aparelho.abrir().ver()]).toEqual(['1']);
    expect(await ranking.abrirPartida(BIA, nivelDoTamanho(2))).toBeNull();
  });

  it('joga o cubo do servidor e recebe o lugar', async () => {
    const aparelho = new Aparelho();
    const ranking = aparelho.abrir();
    await ranking.entrar(LUIZ);
    const vitoria = await aparelho.jogar(ranking, LUIZ);
    expect(await ranking.enviar(LUIZ, vitoria)).toEqual({
      estado: 'aceito',
      lugar: 1,
      recorde: 20_000,
    });
    const [nivel1] = await ranking.buscarRanking(LUIZ);
    expect(nivel1).toEqual({
      nivel: '2x2',
      melhores: [{ apelido: 'Luiz', tempo: 20_000 }],
      meu: { lugar: 1, apelido: 'Luiz', tempo: 20_000 },
    });
  });

  it('avisa que ficou sem contato e aceita enviar de novo', async () => {
    const aparelho = new Aparelho();
    const ranking = aparelho.abrir();
    await ranking.entrar(LUIZ);
    const vitoria = await aparelho.jogar(ranking, LUIZ);
    aparelho.internet = false;
    expect(await ranking.enviar(LUIZ, vitoria)).toEqual({ estado: 'semContato' });
    expect(await ranking.abrirPartida(LUIZ, nivelDoTamanho(2))).toBeNull();
    await expect(ranking.buscarRanking(LUIZ)).rejects.toThrow('contato');
    aparelho.internet = true;
    expect(await ranking.enviar(LUIZ, vitoria)).toMatchObject({ estado: 'aceito' });
  });

  it('diz quando o servidor recusou a partida', async () => {
    const aparelho = new Aparelho();
    const ranking = aparelho.abrir();
    await ranking.entrar(LUIZ);
    const vitoria = await aparelho.jogar(ranking, LUIZ);
    const falsa = { ...vitoria, tempo: 1 };
    expect(await ranking.enviar(LUIZ, falsa)).toEqual({ estado: 'recusado' });
  });

  it('não entra com apelido ofensivo, nem sem contato', async () => {
    const aparelho = new Aparelho();
    const ranking = aparelho.abrir();
    expect(await ranking.entrar({ id: '3', apelido: 'merda' })).toBe('apelido');
    aparelho.internet = false;
    expect(await ranking.entrar(LUIZ)).toBe('semContato');
    expect(ranking.ver().size).toBe(0);
  });

  it('sem poder guardar a chave, não deixa ninguém para trás no servidor', async () => {
    const aparelho = new Aparelho();
    const ranking = aparelho.abrir();
    aparelho.cheio = true;
    expect(await ranking.entrar(LUIZ)).toBe('semGuardar');
    expect(ranking.ver().size).toBe(0);
    expect(aparelho.quantosNoServidor()).toBe(0);
  });

  it('leva o apelido novo para o ranking, mesmo trocado sem internet', async () => {
    const aparelho = new Aparelho();
    const ranking = aparelho.abrir();
    await ranking.entrar(LUIZ);
    await ranking.enviar(LUIZ, await aparelho.jogar(ranking, LUIZ));
    const luiza = { ...LUIZ, apelido: 'Luiza' };
    aparelho.internet = false;
    await ranking.porEmDia([luiza]);
    aparelho.internet = true;
    await aparelho.abrir().porEmDia([luiza, BIA]);
    expect((await aparelho.servidor.rankingDo2x2()).melhores).toEqual([
      { apelido: 'Luiza', tempo: 20_000 },
    ]);
  });

  it('não insiste em um apelido que o servidor já recusou', async () => {
    const aparelho = new Aparelho();
    const ranking = aparelho.abrir();
    await ranking.entrar(LUIZ);
    const ofensivo = { ...LUIZ, apelido: 'merda' };
    await ranking.porEmDia([ofensivo]);
    const antes = aparelho.pedidos;
    await ranking.porEmDia([ofensivo]);
    expect(aparelho.pedidos).toBe(antes);
    expect([...ranking.ver()]).toEqual(['1']);
  });

  it('sai na hora e apaga do servidor quando a internet volta', async () => {
    const aparelho = new Aparelho();
    const ranking = aparelho.abrir();
    await ranking.entrar(LUIZ);
    await ranking.enviar(LUIZ, await aparelho.jogar(ranking, LUIZ));
    aparelho.internet = false;
    expect(await ranking.sair('1')).toBe('pendente');
    expect(ranking.ver().size).toBe(0);
    // Entrar por cima perderia a chave de quem ainda está lá.
    expect(await ranking.entrar(LUIZ)).toBe('semContato');
    aparelho.internet = true;
    await aparelho.abrir().porEmDia([]);
    expect((await aparelho.servidor.rankingDo2x2()).melhores).toEqual([]);
    expect(await ranking.entrar(LUIZ)).toBe('entrou');
  });

  it('tocar duas vezes em entrar não cria outro jogador', async () => {
    const aparelho = new Aparelho();
    const ranking = aparelho.abrir();
    expect(await Promise.all([ranking.entrar(LUIZ), ranking.entrar(LUIZ)])).toEqual([
      'entrou',
      'entrou',
    ]);
    expect(aparelho.quantosNoServidor()).toBe(1);
  });

  it('sair no meio da entrada não deixa ninguém para trás no servidor', async () => {
    const aparelho = new Aparelho();
    const ranking = aparelho.abrir();
    const entrada = ranking.entrar(LUIZ);
    expect(await ranking.sair('1')).toBe('saiu');
    await entrada;
    expect(ranking.ver().size).toBe(0);
    expect(aparelho.quantosNoServidor()).toBe(0);
  });

  it('a resposta atrasada de uma aba não apaga a inscrição nova feita em outra', async () => {
    const aparelho = new Aparelho();
    const [esta, outra] = [aparelho.abrir(), aparelho.abrir()];
    await esta.entrar(LUIZ);
    outra.atualizar();
    const soltar = aparelho.segurarResposta();
    const saida = esta.sair('1');
    await outra.sair('1');
    expect(await outra.entrar(LUIZ)).toBe('entrou');
    soltar();
    await saida;
    expect([...aparelho.abrir().ver()]).toEqual(['1']);
    expect(aparelho.quantosNoServidor()).toBe(1);
  });

  it('esquece a inscrição que o dono do jogo apagou', async () => {
    const aparelho = new Aparelho();
    const ranking = aparelho.abrir();
    await ranking.entrar(LUIZ);
    aparelho.servidor.banco.exec('DELETE FROM jogadores');
    const niveis = await ranking.buscarRanking(LUIZ);
    expect(niveis).toHaveLength(4);
    expect(ranking.ver().size).toBe(0);
  });

  it('mostra a inscrição feita em outra aba', async () => {
    const aparelho = new Aparelho();
    const [esta, outra] = [aparelho.abrir(), aparelho.abrir()];
    await outra.entrar(LUIZ);
    let avisos = 0;
    esta.assinar(() => avisos++);
    esta.atualizar();
    expect([...esta.ver()]).toEqual(['1']);
    expect(avisos).toBe(1);
  });

  it.each([
    '<html>erro</html>',
    '{}',
    '{"niveis":[{"nivel":"2x2"}]}',
    '{"niveis":[{"nivel":"2x2","melhores":[{"apelido":1,"tempo":2}],"meu":null}]}',
  ])('trata a resposta estranha %s como falta de contato', async (texto) => {
    const buscar = () => Promise.resolve(new Response(texto));
    await expect(criarRankingNaInternet(buscar).buscarRanking(null)).rejects.toThrow('contato');
  });
});

/** Um navegador com o próprio armazenamento, ligado ao servidor de teste. */
class Aparelho {
  readonly servidor = new ServidorDeTeste();
  internet = true;
  cheio = false;
  pedidos = 0;
  private readonly guardados = new Map<string, string>();
  private espera: Promise<void> = Promise.resolve();

  abrir(): ParticipacaoNoRanking {
    return new ParticipacaoNoRanking({
      servidor: criarRankingNaInternet((endereco, opcoes) => this.buscar(endereco, opcoes)),
      inscricoes: criarInscricoesNoAparelho(() => this.armazenamento),
      aoFalhar: () => undefined,
    });
  }

  quantosNoServidor(): number {
    return this.servidor.banco.prepare('SELECT id FROM jogadores').all().length;
  }

  /** A resposta do próximo pedido só chega quando a função devolvida for chamada. */
  segurarResposta(): () => void {
    let soltar: () => void = () => undefined;
    this.espera = new Promise((resolver) => (soltar = resolver));
    return soltar;
  }

  /** Abre uma partida, monta o cubo e devolve o que vai para o servidor. */
  async jogar(ranking: ParticipacaoNoRanking, jogador: Jogador) {
    const oficial = await ranking.abrirPartida(jogador, nivelDoTamanho(2));
    if (!oficial) throw new Error('O servidor não abriu a partida');
    this.servidor.relogio.agora += 25_000;
    const giros = escreverGiros(montarPorOutroCaminho(oficial.embaralhamento, 2));
    return { partida: oficial.partida, giros, tempo: 20_000 };
  }

  private readonly armazenamento: Armazenamento = {
    getItem: (chave) => this.guardados.get(chave) ?? null,
    setItem: (chave, valor) => {
      if (this.cheio) throw new DOMException('cheio', 'QuotaExceededError');
      this.guardados.set(chave, valor);
    },
    removeItem: (chave) => this.guardados.delete(chave),
  };

  private async buscar(endereco: string, opcoes: RequestInit): Promise<Response> {
    if (!this.internet) throw new TypeError('Failed to fetch');
    this.pedidos += 1;
    const { espera } = this;
    this.espera = Promise.resolve();
    const resposta = await this.servidor.atender(
      new Request(`https://jogo.test${endereco}`, opcoes),
    );
    await espera;
    return resposta;
  }
}
