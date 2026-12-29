import { expect, it } from 'vitest';
import { NIVEIS } from '../../../src/domain/niveis';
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
  reiniciada: false,
};

it('explica a dica durante o jogo, mas na pausa avisa só da pausa', () => {
  expect(avisoDaPartida(JOGANDO)).toContain('camada acesa');
  expect(avisoDaPartida({ ...JOGANDO, etapa: 'pausada' })).toBe('Partida pausada');
});

it('reiniciar avisa que o cubo é outro: sem animação, a troca pode passar despercebida', () => {
  const pronta: Vista = { ...JOGANDO, etapa: 'pronta', dica: null };
  expect(avisoDaPartida(pronta)).toContain('Arraste uma camada');
  expect(avisoDaPartida({ ...pronta, reiniciada: true })).toContain('Cubo embaralhado de novo');
});

it('o convite para jogar diz o nível e o tamanho', () => {
  expect(TEXTOS.niveis.jogarQual(nivel('2x2-1'))).toBe('Jogar o nível 1 do 2×2');
  expect(TEXTOS.niveis.jogarQual(nivel('3x3-8'))).toBe('Jogar o nível Mestre do 3×3');
});

it('depois da vitória, o botão diz para onde vai', () => {
  expect(nomeDoDestino(nivel('2x2-1'), nivel('2x2-2'))).toBe('Nível 2');
  expect(nomeDoDestino(nivel('2x2-7'), nivel('2x2-8'))).toBe('Mestre');
  expect(nomeDoDestino(nivel('2x2-7'), nivel('3x3-1'))).toBe('Cubo 3×3');
});

it('o teclado só fala das camadas de dentro nos cubos que têm', () => {
  const teclasDeDentro = (tamanho: number) =>
    TEXTOS.partida.atalhos(tamanho).find(({ efeito }) => efeito.includes('de dentro'))?.teclas;
  expect(teclasDeDentro(2)).toBeUndefined();
  expect(teclasDeDentro(3)).toEqual(['2']);
  expect(teclasDeDentro(5)).toEqual(['2', '3']);
});

it('a chamada da tela de níveis acompanha o progresso', () => {
  const montou = (quantos: number) => new Map(NIVEIS.slice(0, quantos).map(({ id }) => [id, 1]));
  expect(TEXTOS.niveis.chamada(montou(0))).toBe('Comece por aqui');
  expect(TEXTOS.niveis.chamada(montou(31))).toBe('Próximo nível');
  expect(TEXTOS.niveis.chamada(montou(32))).toContain('Tudo montado');
});
