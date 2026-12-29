import { describe, expect, it, vi } from 'vitest';
import {
  criarCubo,
  estaMontado,
  girar,
  giroContrario,
  type Cubo,
  type Face,
  type Giro,
} from '../../../src/domain/cubo';
import type { Resultado } from '../../../src/domain/progresso';
import {
  ControleDaPartida,
  type CuboNaTela,
} from '../../../src/presentation/jogo/controleDaPartida';
import type { PartidaOficial } from '../../../src/services/participacaoNoRanking';
import { nivelDoTamanho } from '../../apoio/niveis';

/** Com o sorteio em zero, o embaralhamento de 1 giro é este. */
const EMBARALHADO: Giro = { eixo: 'x', camada: 0, quartos: 1 };
const CERTO = giroContrario(EMBARALHADO);
const ERRADO: Giro = { eixo: 'z', camada: 1, quartos: 1 };

describe('controle da partida', () => {
  it('abre com o cubo já embaralhado e pronto para girar', () => {
    const { controle, cubo, abrir } = novoJogo(1);
    abrir();
    expect(cubo.mostrados).toEqual([girar(criarCubo(2), EMBARALHADO)]);
    expect(cubo.feitos).toEqual([]);
    expect(controle.verVista()).toMatchObject({ etapa: 'pronta', reiniciada: false });
    expect(cubo.podeGirar).toBe(true);
  });

  it('entrega o tempo da vitória, trava o cubo e comemora', () => {
    const { controle, cubo, relogio, vitorias, abrir } = novoJogo(1);
    abrir();
    relogio.agora = 1_000;
    controle.aoComecarGiro();
    relogio.agora = 3_400;
    controle.aoGirar(CERTO);
    expect(vitorias).toEqual([{ tempo: 2_400, usouDica: false }]);
    expect(controle.verVista()).toMatchObject({ etapa: 'montada', novoRecorde: true });
    expect(cubo.podeGirar).toBe(false);
    expect(cubo.comemorou).toBe(true);
  });

  it('desfaz o giro que ainda estava assentando', () => {
    const { controle, cubo, abrir } = novoJogo(3);
    abrir();
    controle.aoComecarGiro();
    cubo.assentando = () => controle.aoGirar(ERRADO);
    controle.desfazer();
    expect(cubo.feitos.at(-1)).toEqual(giroContrario(ERRADO));
    expect(controle.verVista()).toMatchObject({ etapa: 'jogando', giros: 0, podeDesfazer: false });
  });

  it('reinicia com outro cubo embaralhado e com tempo, giros e dica zerados', () => {
    const { controle, cubo, relogio, abrir } = novoJogo(3);
    abrir();
    controle.pedirDica();
    controle.aoComecarGiro();
    cubo.assentando = () => controle.aoGirar(ERRADO);
    relogio.agora = 9_000;
    controle.recomecar();
    expect(cubo.mostrados).toHaveLength(2);
    expect(cubo.mostrados.some(estaMontado)).toBe(false);
    expect(cubo.podeGirar).toBe(true);
    expect(controle.tempo()).toBe(0);
    expect(controle.verVista()).toMatchObject({
      etapa: 'pronta',
      reiniciada: true,
      giros: 0,
      usouDica: false,
      dica: null,
    });
  });

  it('pausa travando o cubo, e continua de onde parou', () => {
    const { controle, cubo, relogio, abrir } = novoJogo(3);
    abrir();
    controle.aoComecarGiro();
    relogio.agora = 2_000;
    controle.pausar();
    expect(controle.verVista().etapa).toBe('pausada');
    expect(cubo.podeGirar).toBe(false);
    relogio.agora = 50_000;
    controle.continuar();
    expect(controle.tempo()).toBe(2_000);
    expect(cubo.podeGirar).toBe(true);
  });

  it('vence, em vez de pausar, se o giro que assentava montou o cubo', () => {
    const { controle, cubo, vitorias, abrir } = novoJogo(1);
    abrir();
    controle.aoComecarGiro();
    cubo.assentando = () => controle.aoGirar(CERTO);
    controle.pausar();
    expect(controle.verVista().etapa).toBe('montada');
    expect(vitorias).toHaveLength(1);
    expect(cubo.podeGirar).toBe(false);
  });

  it('volta a mostrar a dica depois da pausa', () => {
    const { controle, cubo, abrir } = novoJogo(3);
    abrir();
    controle.aoComecarGiro();
    controle.aoGirar(ERRADO);
    controle.pedirDica();
    const { dica } = controle.verVista();
    controle.pausar();
    cubo.indicado = null;
    controle.continuar();
    expect(cubo.indicado).toEqual(dica);
  });

  it('mostra a dica no cubo até o próximo giro', () => {
    const { controle, cubo, abrir } = novoJogo(1);
    abrir();
    controle.pedirDica();
    expect(cubo.indicado).toEqual(CERTO);
    expect(controle.verVista()).toMatchObject({ dica: CERTO, usouDica: true });
    controle.aoComecarGiro();
    expect(controle.verVista()).toMatchObject({ dica: null, usouDica: true });
  });

  it('gira pelo teclado também as camadas de dentro, só as que o cubo tem', () => {
    const { controle, cubo, abrir } = novoJogo(1);
    abrir();
    controle.girarFace('direita', 1);
    controle.girarFace('direita', -1, 1);
    controle.girarFace('direita', 1, 2);
    expect(cubo.pelasTeclas).toEqual([
      ['direita', 1, 0],
      ['direita', -1, 1],
    ]);
  });

  it('avisa quem acompanha a cada mudança, até sair', () => {
    const { controle, abrir } = novoJogo(1);
    let avisos = 0;
    const sair = controle.assinar(() => avisos++);
    abrir();
    expect(avisos).toBe(1);
    sair();
    controle.aoComecarGiro();
    expect(avisos).toBe(1);
  });
});

describe('controle da partida no ranking', () => {
  it('espera o cubo do servidor para abrir, e ele vale para o ranking', async () => {
    const { controle, cubo, abrir, responder } = novoJogoNoRanking();
    abrir();
    expect(controle.verVista()).toMatchObject({ etapa: 'abrindo', ranking: 'fora' });
    expect(cubo.mostrados).toEqual([]);
    await responder(OFICIAL);
    expect(cubo.mostrados).toEqual([girar(criarCubo(2), ERRADO)]);
    expect(controle.verVista()).toMatchObject({ etapa: 'pronta', ranking: 'valendo' });
  });

  it('entrega a vitória para enviar quando o cubo fica montado', async () => {
    const { controle, relogio, abrir, responder } = novoJogoNoRanking();
    abrir();
    await responder(OFICIAL);
    relogio.agora = 1_000;
    controle.aoComecarGiro();
    relogio.agora = 3_400;
    controle.aoGirar(giroContrario(ERRADO));
    expect(controle.verVista().vitoria).toEqual({ partida: 'p1', giros: 'z1-', tempo: 2_400 });
  });

  it('com dica, não há vitória para enviar', async () => {
    const { controle, abrir, responder } = novoJogoNoRanking();
    abrir();
    await responder(OFICIAL);
    controle.pedirDica();
    controle.aoComecarGiro();
    controle.aoGirar(giroContrario(ERRADO));
    expect(controle.verVista()).toMatchObject({ etapa: 'montada', vitoria: null });
  });

  it('sem contato, joga com um cubo do aparelho e avisa', async () => {
    const { controle, cubo, abrir, responder } = novoJogoNoRanking();
    abrir();
    await responder(null);
    expect(cubo.mostrados).toEqual([girar(criarCubo(2), EMBARALHADO)]);
    expect(controle.verVista()).toMatchObject({ etapa: 'pronta', ranking: 'naoVale' });
    controle.aoComecarGiro();
    controle.aoGirar(CERTO);
    expect(controle.verVista()).toMatchObject({ etapa: 'montada', vitoria: null });
  });

  it('ao reiniciar, trava o cubo antigo até o novo chegar', async () => {
    const { controle, cubo, abrir, responder } = novoJogoNoRanking();
    abrir();
    await responder(OFICIAL);
    controle.recomecar();
    expect(cubo.podeGirar).toBe(false);
    expect(controle.verVista().etapa).toBe('abrindo');
    await responder({ ...OFICIAL, partida: 'p2' });
    expect(cubo.podeGirar).toBe(true);
    expect(controle.verVista()).toMatchObject({ etapa: 'pronta', reiniciada: true });
  });

  it('se o pedido quebrar, registra o erro e abre com um cubo do aparelho', async () => {
    const registrar = vi.fn();
    vi.stubGlobal('reportError', registrar);
    const { controle, abrir } = novoJogo(1, () => Promise.reject(new Error('defeito')));
    abrir();
    await vi.waitFor(() => expect(controle.verVista().etapa).toBe('pronta'));
    expect(controle.verVista().ranking).toBe('naoVale');
    expect(registrar).toHaveBeenCalledOnce();
    vi.unstubAllGlobals();
  });

  it('ignora o cubo que chega depois de sair da tela', async () => {
    const { controle, cubo, abrir, responder } = novoJogoNoRanking();
    abrir();
    controle.desligar();
    await responder(OFICIAL);
    expect(cubo.mostrados).toEqual([]);
    expect(controle.verVista().etapa).toBe('abrindo');
  });
});

const OFICIAL: PartidaOficial = { partida: 'p1', embaralhamento: [ERRADO] };

function novoJogoNoRanking() {
  const esperando: ((oficial: PartidaOficial | null) => void)[] = [];
  const jogo = novoJogo(1, () => new Promise((resolver) => esperando.push(resolver)));
  /** Responde ao pedido mais antigo e espera o controle reagir. */
  const responder = async (oficial: PartidaOficial | null) => {
    esperando.shift()?.(oficial);
    await Promise.resolve();
  };
  return { ...jogo, responder };
}

function novoJogo(
  giros: number,
  pedirOficial: (() => Promise<PartidaOficial | null>) | null = null,
) {
  const relogio = { agora: 0 };
  const vitorias: Resultado[] = [];
  const cubo = new CuboDeMentira();
  const controle = new ControleDaPartida({
    nivel: { ...nivelDoTamanho(2), giros },
    sortear: () => 0,
    agora: () => relogio.agora,
    pedirOficial,
    aoVencer: (resultado) => {
      vitorias.push(resultado);
      return true;
    },
  });
  return { controle, cubo, relogio, vitorias, abrir: () => controle.ligar(cubo) };
}

/** Fica no lugar do cubo 3D: só anota o que o controle mandou fazer. */
class CuboDeMentira implements CuboNaTela {
  podeGirar = false;
  comemorou = false;
  indicado: Giro | null = null;
  assentando: (() => void) | null = null;
  readonly mostrados: Cubo[] = [];
  readonly feitos: Giro[] = [];
  readonly pelasTeclas: [Face, 1 | -1, number][] = [];

  assentar(): void {
    const terminar = this.assentando;
    this.assentando = null;
    terminar?.();
  }
  mostrar(cubo: Cubo): void {
    this.assentar();
    this.mostrados.push(cubo);
  }
  girar(giro: Giro): void {
    this.feitos.push(giro);
  }
  indicar(giro: Giro): void {
    this.indicado = giro;
  }
  comemorar(): void {
    this.comemorou = true;
  }
  girarFace(...pedido: [Face, 1 | -1, number]): void {
    this.pelasTeclas.push(pedido);
  }
  empurrar(): void {
    throw new Error('Nenhum teste daqui vira o cubo');
  }
}
