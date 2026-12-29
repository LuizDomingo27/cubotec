import { EIXOS, type Giro, type Quartos } from './cubo';

/** O sinal diz para onde a camada gira, e o 2 é a meia-volta. */
const SINAL_DOS_QUARTOS: Readonly<Record<Quartos, string>> = { 1: '+', [-1]: '-', 2: '2' };
const QUARTOS_DO_SINAL: ReadonlyMap<string, Quartos> = new Map([
  ['+', 1],
  ['-', -1],
  ['2', 2],
]);
const LETRAS_POR_GIRO = 3;

/** Escreve os giros em texto, para guardar e enviar. "x0+" é a camada 0 do eixo x, um quarto. */
export function escreverGiros(giros: readonly Giro[]): string {
  return giros
    .map(({ eixo, camada, quartos }) => `${eixo}${camada}${SINAL_DOS_QUARTOS[quartos]}`)
    .join('');
}

/** Lê o que `escreverGiros` escreveu. Nulo se algum giro não existe em um cubo deste tamanho. */
export function lerGiros(texto: string, tamanho: number): Giro[] | null {
  const giros: Giro[] = [];
  for (let inicio = 0; inicio < texto.length; inicio += LETRAS_POR_GIRO) {
    const [letra = '', digito = '', sinal = ''] = texto.slice(inicio, inicio + LETRAS_POR_GIRO);
    const eixo = EIXOS.find((cada) => cada === letra);
    const camada = /^\d$/.test(digito) ? Number(digito) : tamanho;
    const quartos = QUARTOS_DO_SINAL.get(sinal);
    if (!eixo || !quartos || camada >= tamanho) return null;
    giros.push({ eixo, camada, quartos });
  }
  return giros;
}
