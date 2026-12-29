import { expect, it } from 'vitest';
import type { Vista } from '../../../src/presentation/jogo/controleDaPartida';
import { avisoDaPartida, nomeDoDestino, TEXTOS } from '../../../src/presentation/textos';
import { nivel } from '../../apoio/niveis';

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

it('o convite para jogar diz o nível e o tamanho', () => {
  expect(TEXTOS.niveis.jogar(nivel('2x2-1'))).toBe('Jogar o nível 1 do 2×2');
  expect(TEXTOS.niveis.jogar(nivel('3x3-8'))).toBe('Jogar o nível Mestre do 3×3');
});

it('depois da vitória, o botão diz para onde vai', () => {
  expect(nomeDoDestino(nivel('2x2-1'), nivel('2x2-2'))).toBe('Nível 2');
  expect(nomeDoDestino(nivel('2x2-7'), nivel('2x2-8'))).toBe('Mestre');
  expect(nomeDoDestino(nivel('2x2-7'), nivel('3x3-1'))).toBe('Cubo 3×3');
});

it('o teclado só fala das camadas de dentro nos cubos que têm', () => {
  expect(TEXTOS.partida.teclado(2)).not.toContain('de dentro');
  expect(TEXTOS.partida.teclado(3)).toContain('2 antes da letra');
  expect(TEXTOS.partida.teclado(5)).toContain('2 ou 3 antes da letra');
});
