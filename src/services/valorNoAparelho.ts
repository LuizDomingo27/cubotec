import { tentarNoAparelho, type ArmazenamentoIndisponivelError } from './armazenamento';

/** Os dois métodos lançam ArmazenamentoIndisponivelError quando o aparelho não colabora. */
interface Repositorio<T> {
  /** Nulo se nada foi guardado ainda. */
  carregar(): T | null;
  salvar(valor: T): void;
}

/**
 * Um valor que o jogo usa da memória e guarda no aparelho, onde outra aba também pode
 * mudar. Se uma gravação falha, a memória passa a saber mais do que o aparelho e vale.
 */
export class ValorNoAparelho<T> {
  private salvou = true;

  constructor(
    private valor: T,
    private readonly repositorio: Repositorio<T>,
    private readonly aoFalhar: (erro: ArmazenamentoIndisponivelError) => void,
  ) {
    this.recarregar();
  }

  get atual(): T {
    return this.valor;
  }

  /** Falso quando o valor vai se perder ao fechar a página. */
  get guardado(): boolean {
    return this.salvou;
  }

  /** Busca o que outra aba guardou. `ajustar` recebe o do aparelho e o desta aba. */
  recarregar(ajustar: (doAparelho: T, daAba: T) => T = (doAparelho) => doAparelho): void {
    if (!this.salvou) return;
    this.salvou = this.tentar(() => {
      const doAparelho = this.repositorio.carregar();
      if (doAparelho !== null) this.valor = ajustar(doAparelho, this.valor);
    });
  }

  /** Devolve se deu para guardar. Sem guardar, o valor vale até a página fechar. */
  trocar(valor: T): boolean {
    this.valor = valor;
    this.salvou = this.tentar(() => this.repositorio.salvar(valor));
    return this.salvou;
  }

  private tentar(acao: () => void): boolean {
    return tentarNoAparelho(acao, this.aoFalhar);
  }
}
