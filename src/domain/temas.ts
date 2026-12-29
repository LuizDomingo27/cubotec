import type { Face } from './cubo';

interface FormatoDoTema {
  /** Guarda a escolha do jogador no aparelho: não pode mudar depois de publicado. */
  readonly id: string;
  readonly nome: string;
  /** A tecnologia que cada face mostra no cubo montado. */
  readonly tecnologias: Readonly<Record<Face, string>>;
}

/** O jogador escolhe um para qualquer nível. Muda os símbolos, e não a dificuldade. */
export const TEMAS = [
  {
    id: 'linguagens',
    nome: 'Linguagens',
    tecnologias: {
      frente: 'JavaScript',
      direita: 'TypeScript',
      cima: 'Python',
      esquerda: 'Java',
      baixo: 'C#',
      tras: 'Go',
    },
  },
  {
    id: 'bancos',
    nome: 'Bancos',
    tecnologias: {
      frente: 'PostgreSQL',
      direita: 'GraphQL',
      cima: 'MySQL',
      esquerda: 'SQL',
      baixo: 'MongoDB',
      tras: 'Redis',
    },
  },
  {
    id: 'empresas',
    nome: 'Empresas',
    tecnologias: {
      frente: 'Google',
      direita: 'NVIDIA',
      cima: 'Apple',
      esquerda: 'Microsoft',
      baixo: 'Meta',
      tras: 'Amazon',
    },
  },
  {
    id: 'ias',
    nome: 'IAs',
    tecnologias: {
      frente: 'Claude',
      direita: 'ChatGPT',
      cima: 'Mistral',
      esquerda: 'Gemini',
      baixo: 'Perplexity',
      tras: 'Copilot',
    },
  },
  {
    id: 'mais-linguagens',
    nome: 'Mais linguagens',
    tecnologias: {
      frente: 'PHP',
      direita: 'Rust',
      cima: 'Swift',
      esquerda: 'C++',
      baixo: 'Ruby',
      tras: 'Kotlin',
    },
  },
  {
    id: 'mais-bancos',
    nome: 'Mais bancos',
    tecnologias: {
      frente: 'SQLite',
      direita: 'MariaDB',
      cima: 'Cassandra',
      esquerda: 'SQL Server',
      baixo: 'Oracle',
      tras: 'Neo4j',
    },
  },
  {
    id: 'mais-empresas',
    nome: 'Mais empresas',
    tecnologias: {
      frente: 'IBM',
      direita: 'Samsung',
      cima: 'Cisco',
      esquerda: 'Intel',
      baixo: 'AMD',
      tras: 'Adobe',
    },
  },
  {
    id: 'mais-ias',
    nome: 'Mais IAs',
    tecnologias: {
      frente: 'DeepSeek',
      direita: 'Grok',
      cima: 'Ollama',
      esquerda: 'Midjourney',
      baixo: 'Hugging Face',
      tras: 'Llama',
    },
  },
] as const satisfies readonly FormatoDoTema[];

export type Tema = (typeof TEMAS)[number];

export type Tecnologia = Tema['tecnologias'][Face];

/** Nulo quando o que estava guardado não é um tema do jogo. */
export function buscarTema(id: unknown): Tema | null {
  return TEMAS.find((tema) => tema.id === id) ?? null;
}
