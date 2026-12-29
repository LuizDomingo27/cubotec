import type { Nivel } from '../domain/niveis';
import {
  juntarProgressos,
  PROGRESSO_VAZIO,
  registrarVitoria,
  type Progresso,
  type Resultado,
  type Vitoria,
} from '../domain/progresso';
import { tentarNoAparelho, type ArmazenamentoIndisponivelError } from './armazenamento';

/** O progresso de um jogador. Lança ArmazenamentoIndisponivelError quando o aparelho não colabora. */
export interface RepositorioDeProgresso {
  carregar(): Progresso;
  salvar(progresso: Progresso): void;
  apagar(): void;
}

/** Guarda as vitórias de um jogador. Se o aparelho não deixar, o jogo segue com elas só na memória. */
export class ServicoDeProgresso {
  private progresso: Progresso = PROGRESSO_VAZIO;
  private salvou = true;

  constructor(
    private readonly repositorio: RepositorioDeProgresso,
    private readonly aoFalhar: (erro: ArmazenamentoIndisponivelError) => void,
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

  /** Busca o que outra aba pode ter guardado depois que esta abriu. */
  recarregar(): void {
    const leu = this.tentar(() => {
      // Junta em vez de trocar: a memória pode ter vitórias que não puderam ser gravadas.
      this.progresso = juntarProgressos(this.progresso, this.repositorio.carregar());
    });
    // Ler não grava: o que ficou só na memória continua por guardar.
    this.salvou &&= leu;
  }

  concluir(nivel: Nivel, resultado: Resultado): Vitoria {
    this.recarregar();
    const vitoria = registrarVitoria(this.progresso, nivel, resultado);
    this.progresso = vitoria.progresso;
    this.salvou = this.tentar(() => this.repositorio.salvar(vitoria.progresso));
    return vitoria;
  }

  apagar(): void {
    this.progresso = PROGRESSO_VAZIO;
    this.salvou = this.tentar(() => this.repositorio.apagar());
  }

  private tentar(acao: () => void): boolean {
    return tentarNoAparelho(acao, this.aoFalhar);
  }
}
