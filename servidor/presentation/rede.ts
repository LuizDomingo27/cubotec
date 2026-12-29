/** Um endereço IPv6 tem 8 grupos, e os 4 primeiros são os da rede de quem chama. */
const GRUPOS = 8;
const GRUPOS_DA_REDE = 4;

/**
 * A rede de onde veio o pedido. No IPv4 é o próprio endereço. No IPv6, uma casa tem uma
 * infinidade de endereços: contar um por um deixaria trocar a cada pedido.
 */
export function redeDe(endereco: string): string {
  if (!endereco.includes(':')) return endereco;
  const [antes = '', depois = ''] = endereco.split('::');
  const [inicio, fim] = [gruposDe(antes), gruposDe(depois)];
  // O "::" fica no lugar dos grupos zerados que faltam.
  const zeros = Array.from({ length: GRUPOS - inicio.length - fim.length }, () => '0');
  return [...inicio, ...zeros, ...fim].slice(0, GRUPOS_DA_REDE).join(':');
}

function gruposDe(trecho: string): string[] {
  return trecho === '' ? [] : trecho.split(':');
}
