/** O maior salto da animação, em segundos, depois de um quadro que demorou sozinho. */
const MAIOR_TROPECO = 0.05;

/**
 * Diz quanto a animação anda a cada quadro. Um quadro lento sozinho é um tropeço, e a
 * animação não salta. Vários seguidos são um aparelho lento, e ela acompanha o relógio:
 * em câmera lenta, o jogador perderia tempo de partida esperando o giro.
 */
export class RitmoDosQuadros {
  private anterior = 0;
  private duracao = 0;

  /** A animação sai do repouso. Os instantes são em milissegundos. */
  comecar(agora: number): void {
    this.anterior = agora;
  }

  /** Os segundos que a animação deve andar neste quadro. */
  avancar(agora: number): number {
    const duracao = (agora - this.anterior) / 1000;
    const segundos = Math.min(duracao, Math.max(MAIOR_TROPECO, this.duracao));
    this.anterior = agora;
    this.duracao = duracao;
    return segundos;
  }
}
