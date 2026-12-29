import { useSyncExternalStore, type MouseEvent } from 'react';
import { buscarNivel, type Nivel } from '../domain/niveis';

export type Rota =
  /** O nível é nulo quando o endereço não escolhe um. */
  | { readonly tela: 'niveis'; readonly nivel: Nivel | null }
  | { readonly tela: 'tempos' }
  | { readonly tela: 'ranking' }
  | { readonly tela: 'jogadores' }
  | { readonly tela: 'jogo'; readonly nivel: Nivel };

export const ENDERECO_DOS_JOGADORES = '#/jogadores';
export const ENDERECO_DOS_TEMPOS = '#/tempos';
export const ENDERECO_DO_RANKING = '#/ranking';

/** A tela de níveis, com este aberto. Sem nível, ela abre no que o jogador está. */
export function enderecoDosNiveis(nivel?: Nivel): string {
  return nivel ? `#/cubo/${nivel.id}` : '#/';
}

export function enderecoDaPartida({ id }: Nivel): string {
  return `#/nivel/${id}`;
}

/** Endereço desconhecido leva à tela de níveis. */
export function lerRota(endereco: string): Rota {
  const [, tela, qual = ''] = endereco.split('/');
  if (tela === 'jogadores' || tela === 'tempos' || tela === 'ranking') return { tela };
  const nivel = buscarNivel(qual);
  return tela === 'nivel' && nivel ? { tela: 'jogo', nivel } : { tela: 'niveis', nivel };
}

export function useRota(): Rota {
  return lerRota(useSyncExternalStore(assinar, () => location.hash));
}

/** Muda de tela sem empilhar no histórico: voltar não repassa por onde o jogador já passou. */
export function trocarPara(endereco: string): void {
  location.replace(endereco);
}

/** Para o clique de um link: segue o endereço dele sem empilhar no histórico. */
export function seguirSemEmpilhar(evento: MouseEvent<HTMLAnchorElement>): void {
  // Com Ctrl, Shift ou Command, o jogador pediu outra aba ou janela.
  if (evento.ctrlKey || evento.metaKey || evento.shiftKey) return;
  evento.preventDefault();
  trocarPara(evento.currentTarget.hash);
}

function assinar(avisar: () => void): () => void {
  addEventListener('hashchange', avisar);
  return () => removeEventListener('hashchange', avisar);
}
