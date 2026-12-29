/** Quem acompanha uma mudança de estado. As telas usam `assinar` em useSyncExternalStore. */
export class Ouvintes {
  private readonly todos = new Set<() => void>();

  /** Devolve a função que para de acompanhar. */
  readonly assinar = (ouvinte: () => void): (() => void) => {
    this.todos.add(ouvinte);
    return () => this.todos.delete(ouvinte);
  };

  avisar(): void {
    for (const ouvinte of this.todos) ouvinte();
  }
}
