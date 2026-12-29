/**
 * - `botao`: o navegador deixa o jogo oferecer a instalação.
 * - `manual`: só o jogador consegue instalar, pelo menu do navegador (iPhone e iPad).
 * - `nenhuma`: já está instalado ou o navegador não instala.
 */
export type FormaDeInstalar = 'botao' | 'manual' | 'nenhuma';

export interface Instalacao {
  readonly assinar: (ouvinte: () => void) => () => void;
  readonly ver: () => FormaDeInstalar;
  /** Abre a pergunta do próprio navegador. Só faz algo quando a forma é `botao`. */
  readonly instalar: () => Promise<void>;
}
