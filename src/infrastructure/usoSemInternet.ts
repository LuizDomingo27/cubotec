/** Sai de trabalhador.js quando o site é gerado, por scripts/gerarTrabalhador.ts. */
const TRABALHADOR = '/sw.js';

/** Guarda o site no aparelho, para abrir sem internet. Sem suporte, o jogo só roda conectado. */
export async function ligarUsoSemInternet(): Promise<void> {
  if (!('serviceWorker' in navigator)) return;
  await navigator.serviceWorker.register(TRABALHADOR);
}

/** Pede ao navegador que não apague os recordes sozinho quando faltar espaço. */
export async function protegerRecordes(): Promise<void> {
  // Aberto no navegador, o pedido pode virar uma pergunta fora de hora.
  if (!matchMedia('(display-mode: standalone)').matches) return;
  await navigator.storage?.persist?.();
}
