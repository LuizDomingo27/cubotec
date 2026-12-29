import type { Cofre } from '../services/servicoDoRanking';

const BYTES_DO_SEGREDO = 24;

export const cofre: Cofre = {
  novoSegredo: () => emHexadecimal(crypto.getRandomValues(new Uint8Array(BYTES_DO_SEGREDO))),
  // A chave é sorteada e longa: um resumo rápido basta, ao contrário de uma senha.
  resumir: async (chave) => {
    const resumo = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(chave));
    return emHexadecimal(new Uint8Array(resumo));
  },
};

function emHexadecimal(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}
