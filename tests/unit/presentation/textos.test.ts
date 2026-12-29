import { expect, it } from 'vitest';
import type { Situacao } from '../../../src/domain/progresso';
import type { Envio } from '../../../src/services/participacaoNoRanking';
import type { Vista } from '../../../src/presentation/jogo/controleDaPartida';
import {
  avisoDaPartida,
  fraseDaSituacao,
  resultadoDoEnvio,
  sinalDaSituacao,
  TEXTOS,
} from '../../../src/presentation/textos';
import { nivelDoTamanho } from '../../apoio/niveis';

const JOGANDO: Vista = {
  etapa: 'jogando',
  giros: 1,
  podeDesfazer: true,
  usouDica: true,
  dica: { eixo: 'x', camada: 0, quartos: 1 },
  novoRecorde: false,
  reiniciada: false,
  ranking: 'fora',
  vitoria: null,
};

it('explica a dica durante o jogo, mas na pausa avisa só da pausa', () => {
  expect(avisoDaPartida(JOGANDO)).toContain('camada acesa');
  expect(avisoDaPartida({ ...JOGANDO, etapa: 'pausada' })).toBe('Partida pausada');
});

it('reiniciar avisa que o cubo é outro: sem animação, a troca pode passar despercebida', () => {
  const pronta: Vista = { ...JOGANDO, etapa: 'pronta', dica: null, usouDica: false };
  expect(avisoDaPartida(pronta)).toContain('Arraste uma camada');
  expect(avisoDaPartida({ ...pronta, reiniciada: true })).toContain('Cubo embaralhado de novo');
});

it('diz antes do primeiro giro se a partida vale para o ranking', () => {
  const pronta: Vista = { ...JOGANDO, etapa: 'pronta', dica: null, usouDica: false };
  expect(avisoDaPartida(pronta)).not.toContain('ranking');
  expect(avisoDaPartida({ ...pronta, ranking: 'valendo' })).toContain('Vale para o ranking');
  const comDica: Vista = { ...pronta, ranking: 'valendo', usouDica: true };
  expect(avisoDaPartida(comDica)).toContain('não vale recorde');
  expect(avisoDaPartida({ ...pronta, ranking: 'naoVale' })).toContain('só neste aparelho');
});

it('conta em que lugar a vitória ficou, e se o recorde do ranking ainda é outro', () => {
  const dizer = (envio: Envio | { estado: 'enviando' }) => resultadoDoEnvio(envio, 62_300);
  expect(dizer({ estado: 'enviando' })).toBe('Enviando para o ranking');
  expect(dizer({ estado: 'aceito', lugar: 3, recorde: 62_300 })).toBe('3º lugar no ranking');
  expect(dizer({ estado: 'aceito', lugar: 2, recorde: 48_100 })).toBe(
    '2º lugar no ranking, com 0:48,1',
  );
  expect(dizer({ estado: 'semContato' })).toContain('Sem contato');
  expect(dizer({ estado: 'recusado' })).toContain('não aceitou');
});

it('diz em que pé está o nível, por extenso e no espaço curto do cartão', () => {
  const dizer = (situacao: Situacao, tamanho = 3) => [
    fraseDaSituacao(nivelDoTamanho(tamanho), situacao),
    sinalDaSituacao(situacao),
  ];
  expect(dizer({ estado: 'aberto' }, 2)).toEqual(['Comece por aqui', 'Próximo']);
  expect(dizer({ estado: 'aberto' })).toEqual(['Próximo nível', 'Próximo']);
  expect(dizer({ estado: 'montado', recorde: 62_300 })).toEqual(['Montado em 1:02,3', '1:02,3']);
  expect(dizer({ estado: 'montado', recorde: null })).toEqual(['Montado com dica', 'Com dica']);
  expect(dizer({ estado: 'fechado', chave: nivelDoTamanho(2) })).toEqual(['Fechado', 'Fechado']);
});

it('o nível fechado diz como abrir', () => {
  expect(TEXTOS.niveis.comoAbrir(nivelDoTamanho(2))).toBe(
    'Monte o 2×2 para abrir. Com dica também vale.',
  );
});

it('o teclado só fala das camadas de dentro nos cubos que têm', () => {
  const teclasDeDentro = (tamanho: number) =>
    TEXTOS.partida.atalhos(tamanho).find(({ efeito }) => efeito.includes('de dentro'))?.teclas;
  expect(teclasDeDentro(2)).toBeUndefined();
  expect(teclasDeDentro(3)).toEqual(['2']);
  expect(teclasDeDentro(5)).toEqual(['2', '3']);
});
