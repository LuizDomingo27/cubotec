import { expect, it } from 'vitest';
import {
  ENDERECO_DOS_JOGADORES,
  enderecoDoNivel,
  enderecoDosNiveis,
  enderecoDosTempos,
  lerRota,
} from '../../../src/presentation/rota';
import { nivel } from '../../apoio/niveis';

it('cada endereço que o jogo escreve leva à tela certa', () => {
  expect(lerRota(enderecoDosNiveis())).toEqual({ tela: 'niveis', tamanho: null });
  expect(lerRota(enderecoDosNiveis(3))).toEqual({ tela: 'niveis', tamanho: 3 });
  expect(lerRota(enderecoDosTempos(5))).toEqual({ tela: 'tempos', tamanho: 5 });
  expect(lerRota(ENDERECO_DOS_JOGADORES)).toEqual({ tela: 'jogadores' });
  expect(lerRota(enderecoDoNivel(nivel('4x4-2')))).toEqual({
    tela: 'jogo',
    nivel: nivel('4x4-2'),
  });
});

it.each(['', '#', '#/nada', '#/nivel/9x9-1', '#/nivel/__proto__', '#/cubo/6x6', '#/cubo/3x4'])(
  'o endereço "%s" mostra a lista de níveis',
  (endereco) => {
    expect(lerRota(endereco)).toEqual({ tela: 'niveis', tamanho: null });
  },
);
