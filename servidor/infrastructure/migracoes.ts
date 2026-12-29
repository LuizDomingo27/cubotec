import type { Banco } from './banco';

/**
 * Cada item é uma versão do banco, com um comando por texto. Só se acrescenta no fim:
 * mudar um que já foi publicado não muda os bancos que existem.
 */
const VERSOES: readonly (readonly string[])[] = [
  [
    `CREATE TABLE jogadores (
      id TEXT PRIMARY KEY,
      resumo_da_chave TEXT NOT NULL,
      apelido TEXT NOT NULL,
      entrou_em INTEGER NOT NULL
    ) STRICT`,
    `CREATE TABLE partidas (
      id TEXT PRIMARY KEY,
      jogador TEXT NOT NULL REFERENCES jogadores (id) ON DELETE CASCADE,
      nivel TEXT NOT NULL,
      embaralhamento TEXT NOT NULL,
      aberta_em INTEGER NOT NULL,
      concluida INTEGER NOT NULL DEFAULT 0 CHECK (concluida IN (0, 1))
    ) STRICT`,
    'CREATE INDEX partidas_por_jogador ON partidas (jogador)',
    'CREATE INDEX partidas_por_data ON partidas (aberta_em)',
    `CREATE TABLE tempos (
      jogador TEXT NOT NULL REFERENCES jogadores (id) ON DELETE CASCADE,
      nivel TEXT NOT NULL,
      tempo INTEGER NOT NULL CHECK (tempo >= 0),
      feito_em INTEGER NOT NULL,
      PRIMARY KEY (jogador, nivel)
    ) STRICT`,
    'CREATE INDEX tempos_por_nivel ON tempos (nivel, tempo, feito_em, jogador)',
  ],
];

/** Cria ou atualiza as tabelas. Repetir não muda nada. */
export function migrar(banco: Banco): void {
  banco.consultar('CREATE TABLE IF NOT EXISTS versoes (numero INTEGER PRIMARY KEY) STRICT');
  const feitas = banco.consultar('SELECT numero FROM versoes').length;
  VERSOES.slice(feitas).forEach((comandos, indice) =>
    banco.transacao(() => {
      for (const comando of comandos) banco.consultar(comando);
      banco.consultar('INSERT INTO versoes (numero) VALUES (?)', feitas + indice + 1);
    }),
  );
}
