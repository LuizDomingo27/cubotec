import type { Tecnologia } from '../../domain/colecoes';

export interface Simbolo {
  /** Fundo do adesivo. Nunca é a cor do logo oficial da tecnologia. */
  readonly cor: string;
  /** Traços em uma área de 100×100, com o desenho na parte de cima. */
  readonly tracos: string;
  readonly pontos?: readonly (readonly [x: number, y: number, raio: number])[];
}

const AMARELO = '#f0bf2c';
const AZUL = '#3f86f5';
const VERDE = '#38b479';
const VERMELHO = '#e2464b';
const ROXO = '#9a6cea';
const BRANCO = '#e6eaec';

// Símbolos próprios, desenhados para o jogo. Nenhum imita o logo oficial: vários
// donos proíbem o uso do logo no produto dos outros (docs/decisoes.md).
export const SIMBOLOS: Readonly<Record<Tecnologia, Simbolo>> = {
  JavaScript: {
    cor: BRANCO,
    tracos:
      'M39 19 C30 19 33 27 33 33 C33 39 31 42 26 42 C31 42 33 45 33 51 C33 57 30 65 39 65 M61 19 C70 19 67 27 67 33 C67 39 69 42 74 42 C69 42 67 45 67 51 C67 57 70 65 61 65',
    pontos: [
      [50, 33, 4.5],
      [50, 51, 4.5],
    ],
  },
  TypeScript: {
    cor: AMARELO,
    tracos: 'M27 26 L13 42 L27 58 M73 26 L87 42 L73 58 M38 27 H62 M50 27 V59',
  },
  Python: {
    cor: VERDE,
    tracos:
      'M12 61 C17 49 27 48 33 57 C39 67 52 68 55 55 C58 43 47 36 51 27 C55 18 75 17 77 28 C78 35 71 37 65 36 M84 31 L92 28 M84 31 L92 35',
    pontos: [[66, 27.5, 2.4]],
  },
  Java: {
    cor: ROXO,
    tracos:
      'M66.7 22.1 A26 18 -50 0 1 33.3 61.9 A26 18 -50 0 1 66.7 22.1 M66.7 22.1 C50 24 64 43 50 42 C36 41 50 60 33.3 61.9',
  },
  'C#': {
    cor: AZUL,
    tracos: 'M43 19 L35 66 M65 19 L57 66 M26 34 H76 M23 51 H73',
  },
  Go: {
    cor: VERMELHO,
    tracos: 'M50 18 A24 24 0 1 1 49.9 18 M38 42 H61 M53 33 L62 42 L53 51',
  },
  PostgreSQL: {
    cor: AMARELO,
    tracos:
      'M29 26 A21 7.5 0 1 0 71 26 A21 7.5 0 1 0 29 26 M29 26 V59 A21 7.5 0 0 0 71 59 V26 M29 42.5 A21 7.5 0 0 0 71 42.5',
  },
  GraphQL: {
    cor: AZUL,
    tracos: 'M50 24 V60 M50 24 L23 60 M50 24 L77 60',
    pontos: [
      [50, 23, 7.5],
      [23, 60, 7.5],
      [50, 60, 7.5],
      [77, 60, 7.5],
    ],
  },
  MySQL: {
    cor: VERDE,
    tracos:
      'M20 27 Q27.5 18 35 27 T50 27 T65 27 T80 27 M20 43 Q27.5 34 35 43 T50 43 T65 43 T80 43 M20 59 Q27.5 50 35 59 T50 59 T65 59 T80 59',
  },
  SQL: {
    cor: VERMELHO,
    tracos: 'M23 20 H77 V64 H23 Z M23 35 H77 M23 49.5 H77 M43 20 V64',
  },
  MongoDB: {
    cor: ROXO,
    tracos: 'M32 18 H56 L69 31 V66 H32 Z M55 18 V32 H69 M42 44 H59 M42 55 H53',
  },
  Redis: {
    cor: BRANCO,
    tracos: 'M57 16 L31 46 H48 L43 68 L69 38 H52 Z',
  },
};
