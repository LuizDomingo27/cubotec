export class ArmazenamentoIndisponivelError extends Error {
  constructor(motivo: string, options?: ErrorOptions) {
    super(`O aparelho não deixou ler nem guardar os dados do jogo: ${motivo}`, options);
    this.name = 'ArmazenamentoIndisponivelError';
  }
}

/**
 * Faz uma leitura ou gravação que pode falhar sem parar o jogo. Diz se deu certo e
 * deixa passar o erro que não é do armazenamento.
 */
export function tentarNoAparelho(
  acao: () => void,
  aoFalhar: (erro: ArmazenamentoIndisponivelError) => void,
): boolean {
  try {
    acao();
    return true;
  } catch (erro) {
    if (!(erro instanceof ArmazenamentoIndisponivelError)) throw erro;
    aoFalhar(erro);
    return false;
  }
}
