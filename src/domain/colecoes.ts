import type { Face } from './cubo';

interface FormatoDaColecao {
  readonly nome: string;
  /** A tecnologia que cada face mostra no cubo montado. */
  readonly tecnologias: Readonly<Record<Face, string>>;
}

/** Uma por nível, na ordem em que aparecem em cada tamanho: primeiro uma de cada tema. */
export const COLECOES = [
  {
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
] as const satisfies readonly FormatoDaColecao[];

export type Colecao = (typeof COLECOES)[number];

export type Tecnologia = Colecao['tecnologias'][Face];
