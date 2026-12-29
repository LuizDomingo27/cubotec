import type { Jogador } from './jogadores';
import type { Nivel } from './niveis';
import type { Progresso } from './progresso';

export interface ProgressoDoJogador {
  readonly jogador: Jogador;
  readonly progresso: Progresso;
}

export interface TempoNaTabela {
  readonly jogador: Jogador;
  /** O recorde em milissegundos. */
  readonly tempo: number;
}

/** Os recordes de um nível, do menor tempo ao maior. */
export function classificar(todos: readonly ProgressoDoJogador[], { id }: Nivel): TempoNaTabela[] {
  return todos
    .flatMap(({ jogador, progresso }) => {
      const tempo = progresso.get(id) ?? null;
      return tempo === null ? [] : [{ jogador, tempo }];
    })
    .sort((a, b) => a.tempo - b.tempo);
}
