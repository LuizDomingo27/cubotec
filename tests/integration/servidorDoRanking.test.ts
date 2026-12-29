import { describe, expect, it } from 'vitest';
import { ServidorDeTeste } from '../apoio/servidorDoRanking';

describe('servidor do ranking', () => {
  it('põe no ranking o tempo de quem montou o cubo que o servidor sorteou', async () => {
    const servidor = new ServidorDeTeste();
    const luiz = await servidor.entrar('Luiz');
    const { status, corpo } = await servidor.vencer(luiz, 42_000);
    expect(status).toBe(200);
    expect(corpo).toEqual({ lugar: 1, recorde: 42_000 });
    expect(await servidor.rankingDo2x2(luiz)).toEqual({
      nivel: '2x2',
      melhores: [{ apelido: 'Luiz', tempo: 42_000 }],
      meu: { lugar: 1, apelido: 'Luiz', tempo: 42_000 },
    });
  });

  it('ordena do menor tempo ao maior e, no empate, por quem chegou antes', async () => {
    const servidor = new ServidorDeTeste();
    await servidor.vencer(await servidor.entrar('Bia'), 30_000);
    await servidor.vencer(await servidor.entrar('Caio'), 20_000);
    const davi = await servidor.entrar('Davi');
    await servidor.vencer(davi, 30_000);
    const { melhores, meu } = await servidor.rankingDo2x2(davi);
    expect(melhores).toEqual([
      { apelido: 'Caio', tempo: 20_000 },
      { apelido: 'Bia', tempo: 30_000 },
      { apelido: 'Davi', tempo: 30_000 },
    ]);
    expect(meu).toMatchObject({ lugar: 3 });
  });

  it('guarda só o melhor tempo de cada jogador', async () => {
    const servidor = new ServidorDeTeste();
    const luiz = await servidor.entrar('Luiz');
    await servidor.vencer(luiz, 20_000);
    expect((await servidor.vencer(luiz, 50_000)).corpo).toEqual({ lugar: 1, recorde: 20_000 });
    expect((await servidor.vencer(luiz, 15_000)).corpo).toEqual({ lugar: 1, recorde: 15_000 });
    expect((await servidor.rankingDo2x2()).melhores).toHaveLength(1);
  });

  it('mostra os 10 primeiros e o lugar de quem ficou fora deles', async () => {
    const servidor = new ServidorDeTeste();
    for (let i = 1; i <= 11; i += 1) {
      await servidor.vencer(await servidor.entrar(`Jogador ${i}`), i * 10_000);
    }
    const ultimo = await servidor.entrar('Último');
    await servidor.vencer(ultimo, 500_000);
    const { melhores, meu } = await servidor.rankingDo2x2(ultimo);
    expect(melhores).toHaveLength(10);
    expect(meu).toEqual({ lugar: 12, apelido: 'Último', tempo: 500_000 });
  });

  it('separa os níveis e devolve todos, na ordem do jogo', async () => {
    const servidor = new ServidorDeTeste();
    const luiz = await servidor.entrar('Luiz');
    await servidor.vencer(luiz, 90_000, 5);
    const { corpo } = await servidor.pedir('GET /ranking');
    expect(corpo['niveis']).toEqual([
      { nivel: '2x2', melhores: [], meu: null },
      { nivel: '3x3', melhores: [], meu: null },
      { nivel: '4x4', melhores: [], meu: null },
      { nivel: '5x5', melhores: [{ apelido: 'Luiz', tempo: 90_000 }], meu: null },
    ]);
  });

  it('troca o apelido no ranking', async () => {
    const servidor = new ServidorDeTeste();
    const credencial = await servidor.entrar('Luiz');
    await servidor.vencer(credencial, 20_000);
    const troca = { credencial, corpo: { apelido: '  Luiza ' } };
    expect((await servidor.pedir('PUT /jogadores/eu', troca)).status).toBe(204);
    expect((await servidor.rankingDo2x2()).melhores).toEqual([{ apelido: 'Luiza', tempo: 20_000 }]);
  });

  it('apaga tudo de quem sai, e a credencial deixa de valer', async () => {
    const servidor = new ServidorDeTeste();
    const credencial = await servidor.entrar('Luiz');
    await servidor.vencer(credencial, 20_000);
    expect((await servidor.pedir('DELETE /jogadores/eu', { credencial })).status).toBe(204);
    expect((await servidor.rankingDo2x2()).melhores).toEqual([]);
    for (const tabela of ['jogadores', 'partidas', 'tempos']) {
      expect(servidor.banco.prepare(`SELECT * FROM ${tabela}`).all()).toEqual([]);
    }
    expect((await servidor.pedir('GET /ranking', { credencial })).status).toBe(401);
  });

  it('aceita o mesmo envio duas vezes sem contar de novo', async () => {
    const servidor = new ServidorDeTeste();
    const credencial = await servidor.entrar('Luiz');
    const corpo = { ...(await servidor.abrirPartida(credencial)), tempo: 20_000 };
    servidor.relogio.agora += 30_000;
    const primeira = await servidor.pedir('POST /vitorias', { credencial, corpo });
    const mentira = { credencial, corpo: { ...corpo, tempo: 1_000 } };
    expect((await servidor.pedir('POST /vitorias', mentira)).corpo).toEqual(primeira.corpo);
  });

  it('esquece a partida que ninguém terminou em uma semana', async () => {
    const servidor = new ServidorDeTeste();
    const credencial = await servidor.entrar('Luiz');
    const velha = await servidor.abrirPartida(credencial);
    servidor.relogio.agora += 8 * 24 * 60 * 60 * 1_000;
    await servidor.abrirPartida(credencial);
    const envio = { credencial, corpo: { ...velha, tempo: 20_000 } };
    expect((await servidor.pedir('POST /vitorias', envio)).status).toBe(404);
  });
});

describe('segurança do servidor do ranking', () => {
  it('recusa a partida que não confere, e ela não pode ser tentada de novo', async () => {
    const servidor = new ServidorDeTeste();
    const credencial = await servidor.entrar('Luiz');
    const corpo = { ...(await servidor.abrirPartida(credencial)), tempo: 20_000 };
    servidor.relogio.agora += 5_000;
    const recusada = await servidor.pedir('POST /vitorias', { credencial, corpo });
    expect([recusada.status, recusada.corpo]).toEqual([422, { recusa: 'fraude' }]);
    // O motivo fica no servidor: sem ele, não daria para descobrir uma recusa errada.
    expect(String(servidor.registros[0])).toMatch(/POST \/api\/v1\/vitorias.*tempo/);
    servidor.relogio.agora += 60_000;
    expect((await servidor.pedir('POST /vitorias', { credencial, corpo })).status).toBe(404);
    expect((await servidor.rankingDo2x2()).melhores).toEqual([]);
  });

  it('não aceita a partida de outro jogador', async () => {
    const servidor = new ServidorDeTeste();
    const corpo = { ...(await servidor.abrirPartida(await servidor.entrar('Bia'))), tempo: 9_000 };
    servidor.relogio.agora += 20_000;
    const credencial = await servidor.entrar('Luiz');
    expect((await servidor.pedir('POST /vitorias', { credencial, corpo })).status).toBe(404);
  });

  it.each([
    'GET /ranking',
    'PUT /jogadores/eu',
    'DELETE /jogadores/eu',
    'POST /partidas',
    'POST /vitorias',
  ])('recusa %s com uma chave que não é a do jogador', async (rota) => {
    const servidor = new ServidorDeTeste();
    const [id = ''] = (await servidor.entrar('Luiz')).split('.');
    for (const credencial of [`${id}.${'0'.repeat(48)}`, `${id}.`, "' OR '1'='1"]) {
      const { status, corpo } = await servidor.pedir(rota, { credencial });
      expect([status, corpo]).toEqual([401, { recusa: 'inscricao' }]);
    }
  });

  it('nunca guarda a chave nem a devolve depois da entrada', async () => {
    const servidor = new ServidorDeTeste();
    const credencial = await servidor.entrar('Luiz');
    await servidor.vencer(credencial, 20_000);
    const chave = credencial.split('.')[1] ?? '';
    expect(chave).toHaveLength(48);
    const guardado = servidor.banco.prepare('SELECT * FROM jogadores').all();
    const { corpo } = await servidor.pedir('GET /ranking', { credencial });
    expect(JSON.stringify([guardado, corpo])).not.toContain(chave);
    expect(JSON.stringify(corpo)).not.toContain(credencial.split('.')[0]);
  });

  it.each(['', '   ', 'merda', 'www.site.com'])('não deixa entrar como "%s"', async (apelido) => {
    const { status, corpo } = await new ServidorDeTeste().pedir('POST /jogadores', {
      corpo: { apelido },
    });
    expect([status, corpo]).toEqual([422, { recusa: 'apelido' }]);
  });

  it('guarda um apelido com SQL ou HTML como texto comum, cortado em 16 letras', async () => {
    const servidor = new ServidorDeTeste();
    await servidor.vencer(await servidor.entrar("');DROP TABLE x;--"), 20_000);
    await servidor.vencer(await servidor.entrar('<img src=x onerr'), 30_000);
    expect((await servidor.rankingDo2x2()).melhores).toEqual([
      { apelido: "');DROP TABLE x;", tempo: 20_000 },
      { apelido: '<img src=x onerr', tempo: 30_000 },
    ]);
  });

  it.each([{ nivel: '9x9' }, { nivel: 2 }, {}, [], null, 'texto', { __proto__: { nivel: '2x2' } }])(
    'recusa abrir partida com o corpo %j',
    async (corpo) => {
      const servidor = new ServidorDeTeste();
      const credencial = await servidor.entrar('Luiz');
      const resposta = await servidor.pedir('POST /partidas', { credencial, corpo });
      expect([resposta.status, resposta.corpo]).toEqual([400, { recusa: 'pedido' }]);
    },
  );

  it.each([-1, 1.5, '9000', null, 1e20])('recusa o tempo %j', async (tempo) => {
    const servidor = new ServidorDeTeste();
    const credencial = await servidor.entrar('Luiz');
    const corpo = { ...(await servidor.abrirPartida(credencial)), tempo };
    expect((await servidor.pedir('POST /vitorias', { credencial, corpo })).status).toBe(400);
  });

  it('recusa corpo que não é JSON, que é de formulário ou que é grande demais', async () => {
    const servidor = new ServidorDeTeste();
    const mandar = async (tipo: string, body: string) => {
      const pedido = new Request('https://jogo.test/api/v1/jogadores', {
        method: 'POST',
        headers: { 'Content-Type': tipo },
        body,
      });
      return (await servidor.atender(pedido)).status;
    };
    const valido = JSON.stringify({ apelido: 'Luiz' });
    expect(await mandar('application/json', valido)).toBe(201);
    expect(await mandar('application/json', '{')).toBe(400);
    expect(await mandar('text/plain', valido)).toBe(400);
    expect(await mandar('application/x-www-form-urlencoded', valido)).toBe(400);
    expect(await mandar('application/json', `"${'a'.repeat(30_000)}"`)).toBe(400);
  });

  it('não conta por que falhou, mas registra', async () => {
    const servidor = new ServidorDeTeste();
    servidor.banco.close();
    const { status, corpo } = await servidor.pedir('GET /ranking');
    expect([status, corpo]).toEqual([500, { recusa: 'falha' }]);
    expect(servidor.registros).toEqual([['GET /api/v1/ranking', expect.any(Error)]]);
  });

  it('responde sem deixar guardar e sem liberar outros sites', async () => {
    const { cabecalhos } = await new ServidorDeTeste().pedir('GET /ranking');
    expect(cabecalhos.get('Cache-Control')).toBe('no-store');
    expect(cabecalhos.get('X-Content-Type-Options')).toBe('nosniff');
    expect(cabecalhos.has('Access-Control-Allow-Origin')).toBe(false);
  });

  it.each(['GET /nada', 'PATCH /ranking', 'GET /jogadores'])('não atende %s', async (rota) => {
    expect((await new ServidorDeTeste().pedir(rota)).status).toBe(404);
  });
});
