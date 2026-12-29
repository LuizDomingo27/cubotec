import { describe, expect, it } from 'vitest';
import { giroContrario, type Face, type Giro } from '../../../src/domain/cubo';
import type { Resultado } from '../../../src/domain/progresso';
import {
  ControleDaPartida,
  type CuboNaTela,
} from '../../../src/presentation/jogo/controleDaPartida';
import { nivel } from '../../apoio/niveis';

const ERRADO: Giro = { eixo: 'z', camada: 1, quartos: 1 };

describe('controle da partida', () => {
  it('embaralha sozinho ao abrir e só depois deixa girar', async () => {
    const { controle, cubo, abrir } = novoJogo(3);
    const abrindo = abrir();
    expect(controle.verVista().etapa).toBe('embaralhando');
    expect(cubo.podeGirar).toBe(false);
    await abrindo;
    expect(controle.verVista().etapa).toBe('pronta');
    expect(cubo.feitos).toHaveLength(3);
    expect(cubo.podeGirar).toBe(true);
  });

  it('não demora para embaralhar em aparelho lento', async () => {
    const { controle, cubo, relogio, abrir } = novoJogo(60);
    const quadroLento = 400;
    cubo.aoAnimar = () => (relogio.agora += quadroLento);
    await abrir();
    expect(cubo.feitos).toHaveLength(60);
    expect(relogio.agora).toBeLessThanOrEqual(2_000);
    expect(controle.verVista().etapa).toBe('pronta');
  });

  it('mostra todos os giros do embaralhamento quando o aparelho acompanha', async () => {
    const { cubo, relogio, abrir } = novoJogo(3);
    let animados = 0;
    cubo.aoAnimar = () => {
      animados++;
      relogio.agora += 350;
    };
    await abrir();
    expect(animados).toBe(3);
  });

  it('entrega o tempo da vitória, trava o cubo e comemora', async () => {
    const { controle, cubo, relogio, vitorias, abrir } = novoJogo(1);
    await abrir();
    relogio.agora = 1_000;
    controle.aoComecarGiro();
    relogio.agora = 3_400;
    controle.aoGirar(giroContrario(cubo.embaralhado(0)));
    expect(vitorias).toEqual([{ tempo: 2_400, usouDica: false }]);
    expect(controle.verVista()).toMatchObject({ etapa: 'montada', novoRecorde: true });
    expect(cubo.podeGirar).toBe(false);
    expect(cubo.comemorou).toBe(true);
  });

  it('desfaz o giro que ainda estava assentando', async () => {
    const { controle, cubo, abrir } = novoJogo(3);
    await abrir();
    controle.aoComecarGiro();
    cubo.assentando = () => controle.aoGirar(ERRADO);
    controle.desfazer();
    expect(cubo.feitos.at(-1)).toEqual(giroContrario(ERRADO));
    expect(controle.verVista()).toMatchObject({ etapa: 'jogando', giros: 0, podeDesfazer: false });
  });

  it('reinicia do cubo montado, com tempo, giros e dica zerados', async () => {
    const { controle, cubo, relogio, abrir } = novoJogo(3);
    await abrir();
    controle.pedirDica();
    controle.aoComecarGiro();
    cubo.assentando = () => controle.aoGirar(ERRADO);
    relogio.agora = 9_000;
    await controle.embaralhar();
    expect(cubo.remontagens).toBe(2);
    expect(controle.tempo()).toBe(0);
    expect(controle.verVista()).toMatchObject({
      etapa: 'pronta',
      giros: 0,
      usouDica: false,
      dica: null,
    });
  });

  it('pausa travando o cubo, e continua de onde parou', async () => {
    const { controle, cubo, relogio, abrir } = novoJogo(3);
    await abrir();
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

  it('vence, em vez de pausar, se o giro que assentava montou o cubo', async () => {
    const { controle, cubo, vitorias, abrir } = novoJogo(1);
    await abrir();
    controle.aoComecarGiro();
    cubo.assentando = () => controle.aoGirar(giroContrario(cubo.embaralhado(0)));
    controle.pausar();
    expect(controle.verVista().etapa).toBe('montada');
    expect(vitorias).toHaveLength(1);
    expect(cubo.podeGirar).toBe(false);
  });

  it('volta a mostrar a dica depois da pausa', async () => {
    const { controle, cubo, abrir } = novoJogo(3);
    await abrir();
    controle.aoComecarGiro();
    controle.aoGirar(ERRADO);
    controle.pedirDica();
    const { dica } = controle.verVista();
    controle.pausar();
    cubo.indicado = null;
    controle.continuar();
    expect(cubo.indicado).toEqual(dica);
  });

  it('mostra a dica no cubo até o próximo giro', async () => {
    const { controle, cubo, abrir } = novoJogo(1);
    await abrir();
    controle.pedirDica();
    const certo = giroContrario(cubo.embaralhado(0));
    expect(cubo.indicado).toEqual(certo);
    expect(controle.verVista()).toMatchObject({ dica: certo, usouDica: true });
    controle.aoComecarGiro();
    expect(controle.verVista()).toMatchObject({ dica: null, usouDica: true });
  });

  it('ignora os comandos enquanto embaralha', async () => {
    const { controle, cubo, abrir } = novoJogo(3);
    const abrindo = abrir();
    controle.pedirDica();
    controle.desfazer();
    controle.pausar();
    expect(controle.verVista().etapa).toBe('embaralhando');
    expect(cubo.indicado).toBeNull();
    await abrindo;
    expect(cubo.feitos).toHaveLength(3);
  });

  it('gira pelo teclado também as camadas de dentro, só as que o cubo tem', async () => {
    const { controle, cubo, abrir } = novoJogo(1);
    await abrir();
    controle.girarFace('direita', 1);
    controle.girarFace('direita', -1, 1);
    controle.girarFace('direita', 1, 2);
    expect(cubo.pelasTeclas).toEqual([
      ['direita', 1, 0],
      ['direita', -1, 1],
    ]);
  });

  it('larga o cubo de quem saiu da tela durante o embaralhamento', async () => {
    const { controle, cubo, abrir } = novoJogo(3);
    const abrindo = abrir();
    controle.desligar();
    await abrindo;
    expect(cubo.podeGirar).toBe(false);
    expect(controle.verVista().etapa).toBe('abrindo');
  });

  it('avisa quem acompanha a cada mudança, até sair', async () => {
    const { controle, abrir } = novoJogo(1);
    let avisos = 0;
    const sair = controle.assinar(() => avisos++);
    await abrir();
    expect(avisos).toBe(2);
    sair();
    controle.aoComecarGiro();
    expect(avisos).toBe(2);
  });
});

function novoJogo(giros: number) {
  const relogio = { agora: 0 };
  const vitorias: Resultado[] = [];
  const cubo = new CuboDeMentira();
  const controle = new ControleDaPartida({
    nivel: { ...nivel(1), giros },
    sortear: () => 0,
    agora: () => relogio.agora,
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
  remontagens = 0;
  indicado: Giro | null = null;
  assentando: (() => void) | null = null;
  aoAnimar: () => void = () => undefined;
  readonly feitos: Giro[] = [];
  readonly pelasTeclas: [Face, 1 | -1, number][] = [];

  embaralhado(indice: number): Giro {
    const giro = this.feitos[indice];
    if (!giro) throw new Error('O cubo ainda não foi embaralhado');
    return giro;
  }
  assentar(): void {
    const terminar = this.assentando;
    this.assentando = null;
    terminar?.();
  }
  remontar(): void {
    this.assentar();
    this.remontagens++;
  }
  girar(giro: Giro, segundos?: number): Promise<void> {
    this.feitos.push(giro);
    if (segundos !== 0) this.aoAnimar();
    return Promise.resolve();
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
