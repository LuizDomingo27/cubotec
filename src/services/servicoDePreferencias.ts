import { TEMAS, type Tema } from '../domain/temas';
import { tentarNoAparelho, type ArmazenamentoIndisponivelError } from './armazenamento';
import { Ouvintes } from './ouvintes';

/** Escolhas que valem para o aparelho, e não para um jogador. */
export interface Preferencias {
  /** Sem som e sem vibração. */
  readonly mudo: boolean;
  /** Já fechou o convite para instalar o jogo. */
  readonly dispensouInstalacao: boolean;
  /** Os símbolos dos cubos, em qualquer nível. */
  readonly tema: Tema;
}

export const PREFERENCIAS_INICIAIS: Preferencias = {
  mudo: false,
  dispensouInstalacao: false,
  tema: TEMAS[0],
};

/** Os dois métodos lançam ArmazenamentoIndisponivelError quando o aparelho não colabora. */
export interface RepositorioDePreferencias {
  carregar(): Preferencias;
  salvar(preferencias: Preferencias): void;
}

export class ServicoDePreferencias {
  private preferencias = PREFERENCIAS_INICIAIS;
  private salvou = true;
  private readonly ouvintes = new Ouvintes();
  readonly assinar = this.ouvintes.assinar;

  constructor(
    private readonly repositorio: RepositorioDePreferencias,
    private readonly aoFalhar: (erro: ArmazenamentoIndisponivelError) => void,
  ) {
    this.recarregar();
  }

  readonly ver = (): Preferencias => this.preferencias;

  alternarSom(): void {
    this.trocar({ mudo: !this.preferencias.mudo });
  }

  escolherTema(tema: Tema): void {
    this.trocar({ tema });
  }

  dispensarInstalacao(): void {
    this.trocar({ dispensouInstalacao: true });
  }

  /** Mostra o que outra aba escolheu. */
  atualizar(): void {
    this.recarregar();
    this.ouvintes.avisar();
  }

  private trocar(mudanca: Partial<Preferencias>): void {
    this.recarregar();
    this.preferencias = { ...this.preferencias, ...mudanca };
    this.salvou = this.tentar(() => this.repositorio.salvar(this.preferencias));
    this.ouvintes.avisar();
  }

  /** Outra aba pode ter mudado uma escolha depois que esta abriu. */
  private recarregar(): void {
    // Se a última gravação falhou, a memória sabe mais do que o aparelho.
    if (!this.salvou) return;
    this.salvou = this.tentar(() => {
      this.preferencias = this.repositorio.carregar();
    });
  }

  private tentar(acao: () => void): boolean {
    return tentarNoAparelho(acao, this.aoFalhar);
  }
}
