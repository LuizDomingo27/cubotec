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
/** Radianos por passo. Passando de 0,8, a conta desanda e a mola dispara. */
const AVANCO_SEGURO = 0.25;
const PERTO = 0.002;

/** Avança a mola pelo tempo dado, partindo da posição e da velocidade atuais. */
export function avancarMola(
  inicio: Movimento,
  alvo: number,
  mola: Mola,
  segundos: number,
): Movimento & { readonly parou: boolean } {
  const frequencia = (2 * Math.PI) / mola.resposta;
  const maiorPasso = Math.min(MAIOR_PASSO, AVANCO_SEGURO / frequencia);
  let { valor, velocidade } = inicio;
  for (let restante = segundos; restante > 0; restante -= maiorPasso) {
    const passo = Math.min(maiorPasso, restante);
    const aceleracao =
      frequencia ** 2 * (alvo - valor) - 2 * mola.amortecimento * frequencia * velocidade;
    velocidade += aceleracao * passo;
    valor += velocidade * passo;
  }
  const parou = Math.abs(alvo - valor) < PERTO && Math.abs(velocidade) < PERTO * 20;
  return { valor, velocidade, parou };
}
