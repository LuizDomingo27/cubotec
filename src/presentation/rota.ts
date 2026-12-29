import { useSyncExternalStore, type MouseEvent } from 'react';
import { buscarNivel, TAMANHOS, type Nivel } from '../domain/niveis';

export type Rota =
  /** O tamanho é nulo quando o endereço não escolhe um. */
  | { readonly tela: 'niveis'; readonly tamanho: number | null }
  | { readonly tela: 'tempos'; readonly tamanho: number | null }
  | { readonly tela: 'jogadores' }
  | { readonly tela: 'jogo'; readonly nivel: Nivel };

export const ENDERECO_DOS_JOGADORES = '#/jogadores';

export function enderecoDosNiveis(tamanho?: number): string {
  return tamanho === undefined ? '#/' : `#/cubo/${porTamanho(tamanho)}`;
}

export function enderecoDosTempos(tamanho?: number): string {
  return tamanho === undefined ? '#/tempos' : `#/tempos/${porTamanho(tamanho)}`;
}

export function enderecoDoNivel({ id }: Nivel): string {
  return `#/nivel/${id}`;
}

/** Endereço desconhecido leva à lista de níveis. */
export function lerRota(endereco: string): Rota {
  const [, tela, qual = ''] = endereco.split('/');
  const tamanho = TAMANHOS.find((cada) => porTamanho(cada) === qual) ?? null;
  if (tela === 'jogadores') return { tela };
  if (tela === 'tempos') return { tela, tamanho };
  const nivel = tela === 'nivel' ? buscarNivel(qual) : null;
  return nivel ? { tela: 'jogo', nivel } : { tela: 'niveis', tamanho };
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

function porTamanho(tamanho: number): string {
  return `${tamanho}x${tamanho}`;
}

function assinar(avisar: () => void): () => void {
  addEventListener('hashchange', avisar);
  return () => removeEventListener('hashchange', avisar);
}
