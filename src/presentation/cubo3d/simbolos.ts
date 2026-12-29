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
/** As cores dos adesivos. */
export const CORES = [AMARELO, AZUL, VERDE, VERMELHO, ROXO, BRANCO] as const;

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
  Google: {
    cor: ROXO,
    tracos: 'M45 20 A18 18 0 1 1 44.9 20 M58 51 L74 67',
  },
  NVIDIA: {
    cor: AMARELO,
    tracos:
      'M19 18 V66 M19 27 H84 V55 H19 M38 33.5 A7.5 7.5 0 1 1 37.9 33.5 M64 33.5 A7.5 7.5 0 1 1 63.9 33.5 M32 55 V64 H58 V55',
  },
  Apple: {
    cor: VERDE,
    tracos: 'M28 22 H72 V52 H28 Z M16 63 H84',
  },
  Microsoft: {
    cor: BRANCO,
    tracos: 'M28 19 H63 L72 28 V65 H28 Z M39 19 V32 H57 V19 M38 65 V47 H62 V65',
  },
  Meta: {
    cor: VERMELHO,
    tracos: 'M20 33 H80 V61 H62 L55 52 H45 L38 61 H20 Z M29 33 C33 17 67 17 71 33',
  },
  Amazon: {
    cor: AZUL,
    tracos:
      'M50 17 L77 30 V55 L50 68 L23 55 V30 Z M23 30 L50 43 L77 30 M50 43 V68 M36.5 23.5 L63.5 36.5',
  },
  Claude: {
    cor: AZUL,
    tracos:
      'M50 28 C42 20 28 20 18 23 V60 C28 57 42 57 50 65 C58 57 72 57 82 60 V23 C72 20 58 20 50 28 M50 28 V65',
  },
  ChatGPT: {
    cor: AMARELO,
    tracos: 'M20 21 H80 V54 H52 L38 67 V54 H20 Z',
    pontos: [
      [36, 37.5, 4],
      [50, 37.5, 4],
      [64, 37.5, 4],
    ],
  },
  Mistral: {
    cor: BRANCO,
    tracos:
      'M18 33 H58 C71 33 71 17 59 17 C53 17 50 20 50 24 M18 46 H74 C87 46 87 65 75 65 C69 65 66 61 66 57 M18 59 H48',
  },
  Gemini: {
    cor: VERDE,
    tracos: 'M26 19 C40 27 60 27 74 19 M26 66 C40 58 60 58 74 66 M41 25 V60 M59 25 V60',
  },
  Perplexity: {
    cor: ROXO,
    tracos: 'M35 32 C35 13 65 13 65 32 C65 43 50 42 50 53',
    pontos: [[50, 65, 4.5]],
  },
  Copilot: {
    cor: VERMELHO,
    tracos: 'M17 40 L83 18 L62 66 L47 49 Z M47 49 L83 18',
  },
  PHP: {
    cor: AMARELO,
    tracos: 'M39 24 L20 42 L39 60 M54 31 C54 16 79 16 79 31 C79 40 66.5 40 66.5 49',
    pontos: [[66.5, 61.5, 4.5]],
  },
  Rust: {
    cor: AZUL,
    tracos: 'M29 39 H71 V66 H29 Z M38 39 V31 C38 14 62 14 62 31 V39',
    pontos: [[50, 52.5, 4.5]],
  },
  Swift: {
    cor: BRANCO,
    tracos: 'M21 22 L47 42 L21 62 Z M54 22 L80 42 L54 62 Z',
  },
  'C++': {
    cor: VERMELHO,
    tracos: 'M31 28 V56 M17 42 H45 M69 28 V56 M55 42 H83',
  },
  Ruby: {
    cor: ROXO,
    tracos: 'M39 17 H61 L68 26 L50 38 L32 26 Z M41 36 A16 16 0 1 0 59 36',
  },
  Kotlin: {
    cor: VERDE,
    tracos:
      'M41 37 L36 66 H64 L59 37 M38 37 H62 M42 37 V25 L50 18 L58 25 V37 M39 52 H61 M30 27 L18 22 M30 34 L18 39 M70 27 L82 22 M70 34 L82 39',
  },
  SQLite: {
    cor: AMARELO,
    tracos: 'M33 17 H67 V67 H33 Z M46 27 H54',
    pontos: [[50, 57, 3.5]],
  },
  MariaDB: {
    cor: VERMELHO,
    tracos:
      'M50 17 A5.5 5.5 0 1 1 49.9 17 M50 29 V66 M37 39 H63 M24 47 C26 60 38 66 50 66 C62 66 74 60 76 47',
  },
  Cassandra: {
    cor: VERDE,
    tracos: 'M50 20 A22 22 0 1 1 49.9 20',
    pontos: [
      [50, 20, 7.5],
      [70.9, 35.2, 7.5],
      [62.9, 59.8, 7.5],
      [37.1, 59.8, 7.5],
      [29.1, 35.2, 7.5],
    ],
  },
  'SQL Server': {
    cor: AZUL,
    tracos: 'M23 19 H77 V66 H23 Z M23 34.7 H77 M23 50.3 H77',
    pontos: [
      [34, 26.8, 2.6],
      [34, 42.5, 2.6],
      [34, 58.2, 2.6],
    ],
  },
  Oracle: {
    cor: ROXO,
    tracos: 'M50 17 A19 19 0 1 1 49.9 17 M38 53 L33 66 H67 L62 53 M39 34 C40 29 44 26 48 26',
  },
  Neo4j: {
    cor: BRANCO,
    tracos:
      'M47 29 L54 22 C64 12 80 28 70 38 L60 48 M53 55 L46 62 C36 72 20 56 30 46 L40 36 M42 50 L58 34',
  },
  IBM: {
    cor: VERDE,
    tracos: 'M30 20 H82 V65 H18 V32 Z M36 34 V38 M52 34 V38 M68 34 V38 M36 49 V53 M68 49 V53',
  },
  Samsung: {
    cor: VERMELHO,
    tracos: 'M18 29 H82 V59 H18 Z M38 17 L50 29 L62 17 M34 68 H66',
  },
  Cisco: {
    cor: BRANCO,
    tracos:
      'M18 48 H82 V65 H18 Z M26 48 V24 M74 48 V24 M42 38 C46 33 54 33 58 38 M37 26 C44 17 56 17 63 26',
    pontos: [
      [30, 56.5, 3],
      [41, 56.5, 3],
    ],
  },
  Intel: {
    cor: AMARELO,
    tracos:
      'M32 24 H68 V60 H32 Z M45 37 H55 V47 H45 Z M42 24 V16 M58 24 V16 M42 60 V68 M58 60 V68 M32 34 H24 M32 50 H24 M68 34 H76 M68 50 H76',
  },
  AMD: {
    cor: ROXO,
    tracos:
      'M50 17 A25 25 0 1 1 49.9 17 M50 42 C48 31 55 26 62 28 M50 42 C61 40 66 47 64 54 M50 42 C52 53 45 58 38 56 M50 42 C39 44 34 37 36 30',
    pontos: [[50, 42, 5.5]],
  },
  Adobe: {
    cor: AZUL,
    tracos: 'M20 62 C22 42 34 29 50 29 C66 29 78 42 80 62 M23 29 H77',
    pontos: [
      [23, 29, 6.5],
      [50, 29, 7.5],
      [77, 29, 6.5],
    ],
  },
  DeepSeek: {
    cor: AMARELO,
    tracos:
      'M34 36 H68 A14 14 0 0 1 68 64 H34 A14 14 0 0 1 34 36 Z M42 36 V26 H60 V36 M51 26 V16 H61 M12 42 V58',
    pontos: [
      [37, 50, 3.2],
      [51, 50, 3.2],
      [65, 50, 3.2],
    ],
  },
  Grok: {
    cor: AZUL,
    tracos: 'M41 56 C41 47 31 45 31 35 A19 19 0 0 1 69 35 C69 45 59 47 59 56 Z M43 67 H57',
  },
  Ollama: {
    cor: VERDE,
    tracos: 'M17 42 L50 17 L83 42 M27 36 V66 H73 V36 M39 44 L47 51 L39 58 M53 58 H62',
  },
  Midjourney: {
    cor: ROXO,
    tracos: 'M26 62 H60 C74 62 74 43 60 43 H40 C26 43 26 24 40 24 H70',
    pontos: [
      [26, 62, 7],
      [74, 24, 7],
    ],
  },
  'Hugging Face': {
    cor: VERMELHO,
    tracos: 'M50 65 C28 51 19 41 19 31 C19 15 42 13 50 29 C58 13 81 15 81 31 C81 41 72 51 50 65 Z',
  },
  Llama: {
    cor: BRANCO,
    tracos: 'M14 65 L38 26 L62 65 M53 50 L65 34 L86 65 M14 65 H86',
    pontos: [[80, 21, 5]],
  },
};
