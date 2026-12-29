import type { Mola } from './mola';

/** O visual do cubo: corpo grafite, adesivos quase planos e tinta escura. */
export const APARENCIA = {
  corpo: { cor: '#1b1f23', aspereza: 0.38, metal: 0.55 },
  /** Corpo das peças da camada que a dica está mostrando. */
  corpoAceso: { cor: '#f0bf2c', aspereza: 0.45, metal: 0 },
  adesivo: {
    /** Fração da peça que o adesivo ocupa. */
    largura: 0.84,
    canto: 0.07,
    altura: 0.006,
    verniz: 0.15,
  },
  traco: 6.5,
  tinta: '#0f1214',
  letra: '600 11px "Martian Mono Variable"',
  luzAmbiente: 0.55,
  luzDireta: 2.2,
  sombra: 'rgba(0, 0, 0, 0.6)',
} as const;

export const MOLA_DO_GIRO: Mola = { resposta: 0.26, amortecimento: 1 };
export const MOLA_DA_DICA: Mola = { resposta: 0.5, amortecimento: 1 };
export const MOLA_DO_ALINHAMENTO: Mola = { resposta: 0.7, amortecimento: 1 };
export const MOLA_DA_VITORIA: Mola = { resposta: 1.1, amortecimento: 1 };
