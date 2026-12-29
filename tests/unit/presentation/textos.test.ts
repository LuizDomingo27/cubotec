import { expect, it } from 'vitest';
import type { Vista } from '../../../src/presentation/jogo/controleDaPartida';
import { avisoDaPartida } from '../../../src/presentation/textos';

const JOGANDO: Vista = {
  etapa: 'jogando',
  giros: 1,
  podeDesfazer: true,
  usouDica: true,
  dica: { eixo: 'x', camada: 0, quartos: 1 },
  novoRecorde: false,
};

it('explica a dica durante o jogo, mas na pausa avisa só da pausa', () => {
  expect(avisoDaPartida(JOGANDO)).toContain('camada acesa');
  expect(avisoDaPartida({ ...JOGANDO, etapa: 'pausada' })).toBe('Partida pausada');
});
