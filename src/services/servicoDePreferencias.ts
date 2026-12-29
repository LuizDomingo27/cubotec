import { TEMAS, type Tema } from '../domain/temas';
import type { ArmazenamentoIndisponivelError } from './armazenamento';
import { Ouvintes } from './ouvintes';
import { ValorNoAparelho } from './valorNoAparelho';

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
  private readonly preferencias: ValorNoAparelho<Preferencias>;
  private readonly ouvintes = new Ouvintes();
  readonly assinar = this.ouvintes.assinar;

  constructor(
    repositorio: RepositorioDePreferencias,
    aoFalhar: (erro: ArmazenamentoIndisponivelError) => void,
  ) {
    this.preferencias = new ValorNoAparelho(PREFERENCIAS_INICIAIS, repositorio, aoFalhar);
  }

  readonly ver = (): Preferencias => this.preferencias.atual;

  alternarSom(): void {
    this.trocar({ mudo: !this.ver().mudo });
  }

  escolherTema(tema: Tema): void {
    this.trocar({ tema });
  }

  dispensarInstalacao(): void {
    this.trocar({ dispensouInstalacao: true });
  }

  /** Mostra o que outra aba escolheu. */
  atualizar(): void {
    this.preferencias.recarregar();
    this.ouvintes.avisar();
  }

  private trocar(mudanca: Partial<Preferencias>): void {
    this.preferencias.recarregar();
    this.preferencias.trocar({ ...this.ver(), ...mudanca });
    this.ouvintes.avisar();
  }
}
