import type { Face, Giro } from '../../domain/cubo';
import type { Nivel } from '../../domain/niveis';
import * as regras from '../../domain/partida';
import type { Resultado } from '../../domain/progresso';
import { Ouvintes } from '../../services/ouvintes';

/** O que o controle precisa do cubo desenhado. */
export interface CuboNaTela {
  /** Quando falso, arrastar em qualquer lugar só vira o cubo. */
  podeGirar: boolean;
  /** Termina na hora o giro em andamento e avisa `aoGirar`, se ele for do jogador. */
  assentar(): void;
  /** Volta ao cubo montado, depois de assentar. */
  remontar(): void;
  /** Sem `segundos`, usa o ritmo do gesto. Com 0, termina na hora. */
  girar(giro: Giro, segundos?: number): Promise<void>;
  /** Mostra um giro sem fazê-lo. */
  indicar(giro: Giro): void;
  comemorar(): void;
  /**
   * Gira uma camada do lado pedido, como um gesto do jogador. O sentido 1 é o horário,
   * e a profundidade conta as camadas de fora para dentro, a partir de 0.
   */
  girarFace(lado: Face, sentido: 1 | -1, profundidade: number): void;
  /** Vira o cubo inteiro com um empurrão, em pixels por segundo. */
  empurrar(x: number, y: number): void;
}

export type Etapa = 'abrindo' | 'embaralhando' | 'sem3d' | regras.FaseDaPartida;

export interface Vista {
  readonly etapa: Etapa;
  readonly giros: number;
  readonly podeDesfazer: boolean;
  readonly usouDica: boolean;
  /** O giro que a dica está mostrando agora. */
  readonly dica: Giro | null;
  readonly novoRecorde: boolean;
}

interface OpcoesDoControle {
  readonly nivel: Nivel;
  readonly sortear: () => number;
  /** Relógio em milissegundos que só anda para a frente. */
  readonly agora: () => number;
  /** Guarda a vitória e diz se ela é um novo recorde. */
  readonly aoVencer: (resultado: Resultado) => boolean;
}

/** O embaralhamento dura quase o mesmo com 1 ou com 60 giros, para não cansar. */
const EMBARALHAR_EM_SEGUNDOS = 1.6;
const GIRO_MAIS_LENTO_EM_SEGUNDOS = 0.35;
const MILISSEGUNDOS = 1000;

/**
 * Liga as regras da partida ao cubo na tela. Vive fora do React porque os gestos
 * chegam entre um desenho e outro, e a tela só acompanha por `assinar`.
 */
export class ControleDaPartida {
  private partida: regras.Partida;
  private cubo: CuboNaTela | null = null;
  private preparo: 'abrindo' | 'embaralhando' | 'sem3d' | null = 'abrindo';
  private dica: Giro | null = null;
  private novoRecorde = false;
  private vista: Vista;
  private readonly ouvintes = new Ouvintes();
  readonly assinar = this.ouvintes.assinar;

  constructor(private readonly opcoes: OpcoesDoControle) {
    this.partida = regras.criarPartida(opcoes.nivel, opcoes.sortear);
    this.vista = this.montarVista();
  }

  readonly verVista = (): Vista => this.vista;

  /** Duração da partida até agora, em milissegundos inteiros. */
  readonly tempo = (): number =>
    Math.round(regras.tempoDaPartida(this.partida, this.opcoes.agora()));

  ligar(cubo: CuboNaTela): Promise<void> {
    this.cubo = cubo;
    return this.embaralhar();
  }

  desligar(): void {
    this.cubo = null;
    this.publicar('abrindo');
  }

  avisarSem3d(): void {
    this.publicar('sem3d');
  }

  async embaralhar(): Promise<void> {
    const { cubo } = this;
    if (!cubo || this.preparo === 'embaralhando') return;
    // Antes de trocar a partida: o giro que ainda assenta pertence à anterior.
    cubo.remontar();
    cubo.podeGirar = false;
    this.partida = regras.criarPartida(this.opcoes.nivel, this.opcoes.sortear);
    this.dica = null;
    this.novoRecorde = false;
    this.publicar('embaralhando');

    const { embaralhamento } = this.partida;
    const segundos = Math.min(
      GIRO_MAIS_LENTO_EM_SEGUNDOS,
      EMBARALHAR_EM_SEGUNDOS / embaralhamento.length,
    );
    const inicio = this.opcoes.agora();
    for (const [indice, giro] of embaralhamento.entries()) {
      // Em aparelho lento, os giros atrasados não são animados: o jogador não espera por eles.
      const fimPrevisto = inicio + (indice + 1) * segundos * MILISSEGUNDOS;
      await cubo.girar(giro, this.opcoes.agora() > fimPrevisto ? 0 : segundos);
    }
    if (this.cubo !== cubo) return;
    cubo.podeGirar = true;
    this.publicar(null);
  }

  desfazer(): void {
    // O giro que ainda assenta entra na partida agora, e é ele que se desfaz.
    const cubo = this.assentar();
    const volta = regras.desfazer(this.partida);
    if (!cubo || !volta) return;
    this.partida = volta.partida;
    this.dica = null;
    void cubo.girar(volta.giro);
    this.publicar();
  }

  pedirDica(): void {
    const cubo = this.assentar();
    const comDica = regras.pedirDica(this.partida);
    if (!cubo || !comDica) return;
    this.partida = comDica.partida;
    this.dica = comDica.giro;
    cubo.indicar(comDica.giro);
    this.publicar();
  }

  pausar(): void {
    const cubo = this.assentar();
    if (!cubo) return;
    this.partida = regras.pausar(this.partida, this.opcoes.agora());
    if (this.partida.fase === 'pausada') cubo.podeGirar = false;
    this.publicar();
  }

  continuar(): void {
    if (!this.cubo || this.partida.fase !== 'pausada') return;
    this.partida = regras.continuar(this.partida, this.opcoes.agora());
    this.cubo.podeGirar = true;
    if (this.dica) this.cubo.indicar(this.dica);
    this.publicar();
  }

  girarFace(lado: Face, sentido: 1 | -1, profundidade = 0): void {
    if (profundidade >= this.opcoes.nivel.tamanho) return;
    this.assentar()?.girarFace(lado, sentido, profundidade);
  }

  empurrar(x: number, y: number): void {
    if (this.partida.fase !== 'pausada') this.cubo?.empurrar(x, y);
  }

  readonly aoComecarGiro = (): void => {
    this.partida = regras.comecarGiro(this.partida, this.opcoes.agora());
    this.dica = null;
    this.publicar();
  };

  /** A camada parou. O giro é nulo quando ela voltou para onde estava. */
  readonly aoGirar = (giro: Giro | null): void => {
    this.partida = giro
      ? regras.registrarGiro(this.partida, giro, this.opcoes.agora())
      : regras.soltarSemGirar(this.partida, this.opcoes.agora());
    if (this.partida.fase === 'montada') this.vencer();
    this.publicar();
  };

  private vencer(): void {
    this.novoRecorde = this.opcoes.aoVencer({
      tempo: this.tempo(),
      usouDica: this.partida.usouDica,
    });
    if (!this.cubo) return;
    this.cubo.podeGirar = false;
    this.cubo.comemorar();
  }

  /** Devolve o cubo já parado, ou nulo se ele ainda não pode receber comandos. */
  private assentar(): CuboNaTela | null {
    if (this.preparo !== null) return null;
    this.cubo?.assentar();
    return this.cubo;
  }

  private publicar(preparo = this.preparo): void {
    this.preparo = preparo;
    this.vista = this.montarVista();
    this.ouvintes.avisar();
  }

  private montarVista(): Vista {
    const { fase, giros, usouDica } = this.partida;
    return {
      etapa: this.preparo ?? fase,
      giros: giros.length,
      podeDesfazer: this.preparo === null && fase === 'jogando' && giros.length > 0,
      usouDica,
      dica: this.dica,
      novoRecorde: this.novoRecorde,
    };
  }
}
