/** Os campos de um objeto de fora, ainda sem conferir os valores. Nulo se não for um objeto. */
export function lerCampos(valor: unknown): ReadonlyMap<string, unknown> | null {
  const temCampos = typeof valor === 'object' && valor !== null && !Array.isArray(valor);
  return temCampos ? new Map<string, unknown>(Object.entries(valor)) : null;
}
