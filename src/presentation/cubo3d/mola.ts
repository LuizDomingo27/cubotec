export interface Mola {
  /** Segundos para chegar perto do alvo. Menor é mais rápido. */
  readonly resposta: number;
  /** 1 para sem balanço; abaixo de 1, passa do alvo e volta. */
  readonly amortecimento: number;
}

export interface Movimento {
  readonly valor: number;
  readonly velocidade: number;
}

const MAIOR_PASSO = 1 / 240;
const PERTO = 0.002;

/** Avança a mola pelo tempo dado, partindo da posição e da velocidade atuais. */
export function avancarMola(
  inicio: Movimento,
  alvo: number,
  mola: Mola,
  segundos: number,
): Movimento & { readonly parou: boolean } {
  const frequencia = (2 * Math.PI) / mola.resposta;
  let { valor, velocidade } = inicio;
  for (let restante = segundos; restante > 0; restante -= MAIOR_PASSO) {
    const passo = Math.min(MAIOR_PASSO, restante);
    const aceleracao =
      frequencia ** 2 * (alvo - valor) - 2 * mola.amortecimento * frequencia * velocidade;
    velocidade += aceleracao * passo;
    valor += velocidade * passo;
  }
  const parou = Math.abs(alvo - valor) < PERTO && Math.abs(velocidade) < PERTO * 20;
  return { valor, velocidade, parou };
}
