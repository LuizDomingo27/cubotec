const LETRA = '1em "Onest Variable"';

/** Espera a letra do jogo até o limite, em milissegundos. Depois dele, vale a do sistema. */
export async function carregarLetra(limite: number): Promise<void> {
  const desistir = new Promise((resolver) => setTimeout(resolver, limite));
  await Promise.race([document.fonts.load(LETRA), desistir]);
}
