import type { Face } from '../../domain/cubo';
import type { Mola } from './mola';

export interface CorDoAdesivo {
  readonly fundo: string;
  readonly tinta: string;
}

export interface Aparencia {
  readonly corpo: { readonly cor: string; readonly aspereza: number; readonly metal: number };
  readonly adesivo: {
    /** Fração da peça que o adesivo ocupa. */
    readonly largura: number;
    readonly canto: number;
    readonly altura: number;
    readonly verniz: number;
  };
  readonly traco: number;
  readonly letra: string;
  readonly cores: Readonly<Record<Face, CorDoAdesivo>>;
  readonly luzAmbiente: number;
  readonly luzDireta: number;
  readonly sombra: string;
  readonly mola: Mola;
}

export const APARENCIA_ESCURA: Aparencia = {
  corpo: { cor: '#1b1f23', aspereza: 0.38, metal: 0.55 },
  adesivo: { largura: 0.84, canto: 0.07, altura: 0.006, verniz: 0.15 },
  traco: 6.5,
  letra: '600 11px "Martian Mono Variable"',
  cores: {
    frente: { fundo: '#f0bf2c', tinta: '#0f1214' },
    direita: { fundo: '#3f86f5', tinta: '#0f1214' },
    cima: { fundo: '#38b479', tinta: '#0f1214' },
    esquerda: { fundo: '#e2464b', tinta: '#0f1214' },
    baixo: { fundo: '#9a6cea', tinta: '#0f1214' },
    tras: { fundo: '#e6eaec', tinta: '#0f1214' },
  },
  luzAmbiente: 0.55,
  luzDireta: 2.2,
  sombra: 'rgba(0, 0, 0, 0.6)',
  mola: { resposta: 0.26, amortecimento: 1 },
};

export const APARENCIA_CLARA: Aparencia = {
  corpo: { cor: '#ffffff', aspereza: 0.28, metal: 0 },
  adesivo: { largura: 0.86, canto: 0.17, altura: 0.01, verniz: 0.6 },
  traco: 7.5,
  letra: '600 13px system-ui, -apple-system, "Segoe UI", sans-serif',
  cores: {
    frente: { fundo: '#ffc814', tinta: '#1d1d1f' },
    direita: { fundo: '#0a6cff', tinta: '#ffffff' },
    cima: { fundo: '#23a455', tinta: '#ffffff' },
    esquerda: { fundo: '#ee3338', tinta: '#ffffff' },
    baixo: { fundo: '#8447dd', tinta: '#ffffff' },
    tras: { fundo: '#1d1d1f', tinta: '#ffffff' },
  },
  luzAmbiente: 0.85,
  luzDireta: 1.4,
  sombra: 'rgba(29, 29, 31, 0.2)',
  mola: { resposta: 0.32, amortecimento: 1 },
};

export const APARENCIA_COLORIDA: Aparencia = {
  corpo: { cor: '#4a1740', aspereza: 0.5, metal: 0 },
  adesivo: { largura: 0.8, canto: 0.24, altura: 0.07, verniz: 1 },
  traco: 11,
  letra: '600 15px "Fredoka Variable"',
  cores: {
    frente: { fundo: '#ffd426', tinta: '#4a1740' },
    direita: { fundo: '#2a78ff', tinta: '#ffffff' },
    cima: { fundo: '#17b26a', tinta: '#ffffff' },
    esquerda: { fundo: '#ff4438', tinta: '#ffffff' },
    baixo: { fundo: '#8b52f0', tinta: '#ffffff' },
    tras: { fundo: '#ffffff', tinta: '#4a1740' },
  },
  luzAmbiente: 0.8,
  luzDireta: 1.8,
  sombra: 'rgba(120, 20, 70, 0.34)',
  mola: { resposta: 0.34, amortecimento: 0.72 },
};
