import type { Nivel } from '../domain/niveis';
import {
  juntarProgressos,
  PROGRESSO_VAZIO,
  registrarVitoria,
  type Progresso,
  type Resultado,
  type Vitoria,
} from '../domain/progresso';

export class ProgressoIndisponivelError extends Error {
  constructor(motivo: string, options?: ErrorOptions) {
    super(`O progresso do jogador não pôde ser lido nem guardado: ${motivo}`, options);
    this.name = 'ProgressoIndisponivelError';
  }
}

/** Os dois métodos lançam ProgressoIndisponivelError quando o aparelho não colabora. */
export interface RepositorioDeProgresso {
  carregar(): Progresso;
  salvar(progresso: Progresso): void;
}

/** Guarda as vitórias. Se o aparelho não deixar, o jogo segue com elas só na memória. */
export class ServicoDeProgresso {
  private progresso: Progresso = PROGRESSO_VAZIO;
  private salvou = true;

  constructor(
    private readonly repositorio: RepositorioDeProgresso,
    private readonly aoFalhar: (erro: ProgressoIndisponivelError) => void,
  ) {
    this.recarregar();
  }

  /** Falso quando as vitórias vão se perder ao fechar a página. */
  get guardando(): boolean {
    return this.salvou;
  }

  atual(): Progresso {
    return this.progresso;
  }

  concluir(nivel: Nivel, resultado: Resultado): Vitoria {
    // Outra aba pode ter guardado uma vitória depois que esta abriu.
    this.recarregar();
    const vitoria = registrarVitoria(this.progresso, nivel, resultado);
    this.progresso = vitoria.progresso;
    this.salvou = this.tentar(() => this.repositorio.salvar(vitoria.progresso));
    return vitoria;
  }

  private recarregar(): void {
    this.salvou = this.tentar(() => {
      // Junta em vez de trocar: a memória pode ter vitórias que não puderam ser gravadas.
      this.progresso = juntarProgressos(this.progresso, this.repositorio.carregar());
    });
  }

  private tentar(acao: () => void): boolean {
    try {
      acao();
      return true;
    } catch (erro) {
      if (!(erro instanceof ProgressoIndisponivelError)) throw erro;
      this.aoFalhar(erro);
      return false;
    }
  }
}
