import { useSyncExternalStore } from 'react';
import { buscarNivel, type Nivel } from '../domain/niveis';

const PREFIXO_DO_NIVEL = '#/nivel/';

export const ENDERECO_DOS_NIVEIS = '#/';

export function enderecoDoNivel({ id }: Nivel): string {
  return `${PREFIXO_DO_NIVEL}${id}`;
}

/** O nível pedido no endereço, ou nulo quando a tela é a lista de níveis. */
export function useNivelDoEndereco(): Nivel | null {
  const endereco = useSyncExternalStore(assinar, () => location.hash);
  return endereco.startsWith(PREFIXO_DO_NIVEL)
    ? buscarNivel(endereco.slice(PREFIXO_DO_NIVEL.length))
    : null;
}

/** Troca de nível sem empilhar no histórico: voltar leva à lista, e não ao nível anterior. */
export function trocarDeNivel(nivel: Nivel): void {
  location.replace(enderecoDoNivel(nivel));
}

function assinar(avisar: () => void): () => void {
  addEventListener('hashchange', avisar);
  return () => removeEventListener('hashchange', avisar);
}
