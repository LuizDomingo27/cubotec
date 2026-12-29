import { expect, it } from 'vitest';
import { classificar } from '../../../src/domain/tabela';
import { nivelDoTamanho } from '../../apoio/niveis';

const ana = { jogador: { id: 'a', apelido: 'Ana' }, progresso: new Map([['3x3', 9_000]]) };
const bia = { jogador: { id: 'b', apelido: 'Bia' }, progresso: new Map([['3x3', 7_000]]) };
const caio = { jogador: { id: 'c', apelido: 'Caio' }, progresso: new Map([['3x3', null]]) };
const duda = { jogador: { id: 'd', apelido: 'Duda' }, progresso: new Map([['2x2', 1_000]]) };

it('ordena do menor tempo ao maior, só com quem tem recorde no nível', () => {
  expect(classificar([ana, bia, caio, duda], nivelDoTamanho(3))).toEqual([
    { jogador: bia.jogador, tempo: 7_000 },
    { jogador: ana.jogador, tempo: 9_000 },
  ]);
});
