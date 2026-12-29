/** Minutos, segundos e décimos, como em 1:05,3. Corta a sobra, sem arredondar. */
export function formatarTempo(milissegundos: number): string {
  const decimos = Math.floor(milissegundos / 100);
  const minutos = Math.floor(decimos / 600);
  const segundos = Math.floor((decimos % 600) / 10);
  return `${minutos}:${String(segundos).padStart(2, '0')},${decimos % 10}`;
}
