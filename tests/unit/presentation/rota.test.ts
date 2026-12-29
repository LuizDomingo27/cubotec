import { expect, it } from 'vitest';
import {
  ENDERECO_DO_RANKING,
  ENDERECO_DOS_JOGADORES,
  ENDERECO_DOS_TEMPOS,
  enderecoDaPartida,
  enderecoDosNiveis,
  lerRota,
} from '../../../src/presentation/rota';
import { nivelDoTamanho } from '../../apoio/niveis';

it('cada endereço que o jogo escreve leva à tela certa', () => {
  expect(lerRota(enderecoDosNiveis())).toEqual({ tela: 'niveis', nivel: null });
  expect(lerRota(enderecoDosNiveis(nivelDoTamanho(3)))).toEqual({
    tela: 'niveis',
    nivel: nivelDoTamanho(3),
  });
  expect(lerRota(ENDERECO_DOS_TEMPOS)).toEqual({ tela: 'tempos' });
  expect(lerRota(ENDERECO_DO_RANKING)).toEqual({ tela: 'ranking' });
  expect(lerRota(ENDERECO_DOS_JOGADORES)).toEqual({ tela: 'jogadores' });
  expect(lerRota(enderecoDaPartida(nivelDoTamanho(4)))).toEqual({
    tela: 'jogo',
    nivel: nivelDoTamanho(4),
  });
});

it.each(['', '#', '#/nada', '#/nivel/2x2-1', '#/nivel/__proto__', '#/cubo/6x6', '#/cubo/3x4'])(
  'o endereço "%s" mostra os níveis',
  (endereco) => {
    expect(lerRota(endereco)).toEqual({ tela: 'niveis', nivel: null });
  },
);
