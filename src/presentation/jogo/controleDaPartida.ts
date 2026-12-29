import type { Cubo, Face, Giro } from '../../domain/cubo';
import type { Nivel } from '../../domain/niveis';
import * as regras from '../../domain/partida';
import { escreverGiros } from '../../domain/notacao';
import type { Resultado } from '../../domain/progresso';
import type { VitoriaDoRanking } from '../../domain/ranking';
import { Ouvintes } from '../../services/ouvintes';
import type { PartidaOficial } from '../../services/participacaoNoRanking';

/** O que o controle precisa do cubo desenhado. */
export interface CuboNaTela {
  /** Quando falso, arrastar em qualquer lugar só vira o cubo. */
  podeGirar: boolean;
  /** Termina na hora o giro em andamento e avisa `aoGirar`, se ele for do jogador. */
  assentar(): void;
  /** Troca o cubo por este, sem animação, depois de assentar. */
  mostrar(cubo: Cubo): void;
  girar(giro: Giro): void;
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

export type Etapa = 'abrindo' | 'sem3d' | regras.FaseDaPartida;

export interface Vista {
  readonly etapa: Etapa;
  readonly giros: number;
  readonly podeDesfazer: boolean;
  readonly usouDica: boolean;
  /** O giro que a dica está mostrando agora. */
  readonly dica: Giro | null;
  readonly novoRecorde: boolean;
  /** O jogador pediu outro cubo, em vez de abrir o nível agora. */
  readonly reiniciada: boolean;
  /** Fora, para quem não participa. Não vale, se o cubo não veio do servidor. */
  readonly ranking: 'fora' | 'valendo' | 'naoVale';
  /** O que enviar ao ranking depois da vitória, ou nulo se ela não vale para ele. */
  readonly vitoria: VitoriaDoRanking | null;
}

interface OpcoesDoControle {
  readonly nivel: Nivel;
  readonly sortear: () => number;
  /** Relógio em milissegundos que só anda para a frente. */
  readonly agora: () => number;
  /** Guarda a vitória e diz se ela é um novo recorde. */
  readonly aoVencer: (resultado: Resultado) => boolean;
  /** Pede um cubo ao ranking. Nulo para quem não participa. */
  readonly pedirOficial: (() => Promise<PartidaOficial | null>) | null;
}

/**
 * Liga as regras da partida ao cubo na tela. Vive fora do React porque os gestos
 * chegam entre um desenho e outro, e a tela só acompanha por `assinar`.
 */
export class ControleDaPartida {
  private partida: regras.Partida;
  private cubo: CuboNaTela | null = null;
  private preparo: 'abrindo' | 'sem3d' | null = 'abrindo';
  private dica: Giro | null = null;
  private novoRecorde = false;
  private reiniciada = false;
  private oficial: PartidaOficial | null = null;
  private vitoria: VitoriaDoRanking | null = null;
  /** Conta as partidas pedidas, para ignorar o cubo que chegar tarde. */
  private pedidos = 0;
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

  ligar(cubo: CuboNaTela): void {
    this.cubo = cubo;
    this.recomecar();
  }

  desligar(): void {
    this.cubo = null;
    this.publicar('abrindo');
  }

  avisarSem3d(): void {
    this.publicar('sem3d');
  }

  /** Começa outra partida. O cubo já aparece embaralhado: ver os giros entregaria a solução. */
  recomecar(): void {
    const { cubo } = this;
    if (!cubo) return;
    this.reiniciada = this.preparo === null;
    const { pedirOficial } = this.opcoes;
    if (!pedirOficial) return this.comecar(cubo, null);
    cubo.assentar();
    cubo.podeGirar = false;
    this.publicar('abrindo');
    const pedido = ++this.pedidos;
    const abrir = (oficial: PartidaOficial | null) => {
      if (pedido === this.pedidos && cubo === this.cubo) this.comecar(cubo, oficial);
    };
    pedirOficial().then(abrir, (erro: unknown) => {
      reportError(erro);
      abrir(null);
    });
  }

  desfazer(): void {
    // O giro que ainda assenta entra na partida agora, e é ele que se desfaz.
    const cubo = this.assentar();
    const volta = regras.desfazer(this.partida);
    if (!cubo || !volta) return;
    this.partida = volta.partida;
    this.dica = null;
    cubo.girar(volta.giro);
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

  private comecar(cubo: CuboNaTela, oficial: PartidaOficial | null): void {
    const { nivel, sortear } = this.opcoes;
    const partida = oficial
      ? regras.criarPartidaCom(nivel, oficial.embaralhamento)
      : regras.criarPartida(nivel, sortear);
    // Antes de trocar a partida: o giro que ainda assenta pertence à anterior.
    cubo.mostrar(partida.cubo);
    cubo.podeGirar = true;
    this.partida = partida;
    this.oficial = oficial;
    this.vitoria = null;
    this.dica = null;
    this.novoRecorde = false;
    this.publicar(null);
  }

  private vencer(): void {
    const { giros, usouDica } = this.partida;
    const tempo = this.tempo();
    this.novoRecorde = this.opcoes.aoVencer({ tempo, usouDica });
    if (this.oficial && !usouDica) {
      this.vitoria = { partida: this.oficial.partida, giros: escreverGiros(giros), tempo };
    }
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
      reiniciada: this.reiniciada,
      ranking: this.situacaoNoRanking(),
      vitoria: this.vitoria,
    };
  }

  private situacaoNoRanking(): Vista['ranking'] {
    if (this.oficial) return 'valendo';
    return this.opcoes.pedirOficial && this.preparo === null ? 'naoVale' : 'fora';
  }
}
