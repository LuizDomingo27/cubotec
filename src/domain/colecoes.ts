import type { Face } from './cubo';

export type Tecnologia =
  | 'JavaScript'
  | 'TypeScript'
  | 'Python'
  | 'Java'
  | 'C#'
  | 'Go'
  | 'PostgreSQL'
  | 'MySQL'
  | 'MongoDB'
  | 'Redis'
  | 'SQL'
  | 'GraphQL';

export interface Colecao {
  readonly nome: string;
  /** A tecnologia que cada face mostra no cubo montado. */
  readonly tecnologias: Readonly<Record<Face, Tecnologia>>;
}

export const LINGUAGENS: Colecao = {
  nome: 'Linguagens',
  tecnologias: {
    frente: 'JavaScript',
    direita: 'TypeScript',
    cima: 'Python',
    esquerda: 'Java',
    baixo: 'C#',
    tras: 'Go',
  },
};

export const BANCOS: Colecao = {
  nome: 'Bancos',
  tecnologias: {
    frente: 'PostgreSQL',
    direita: 'GraphQL',
    cima: 'MySQL',
    esquerda: 'SQL',
    baixo: 'MongoDB',
    tras: 'Redis',
  },
};
