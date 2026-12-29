/** O que o jogador ouve e sente. Não faz nada quando ele silenciou o jogo. */
export interface Sons {
  /** Uma camada chegou ao novo lugar. */
  encaixe(): void;
  vitoria(): void;
}
