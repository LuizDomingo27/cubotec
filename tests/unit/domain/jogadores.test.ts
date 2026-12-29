import { describe, expect, it } from 'vitest';
import {
  adicionarJogador,
  escolherJogador,
  jogadorAtual,
  JOGADORES_INICIAIS,
  limparApelido,
  problemaNoApelido,
  removerJogador,
  renomearJogador,
  UltimoJogadorError,
} from '../../../src/domain/jogadores';

const ANA = { id: 'a', apelido: 'Ana' };
const BIA = { id: 'b', apelido: 'Bia' };
const duas = { atual: 'a', lista: [ANA, BIA] };

describe('jogadores', () => {
  it('na primeira visita já há um, para jogar sem preencher nada', () => {
    expect(jogadorAtual(JOGADORES_INICIAIS).apelido).toBe('Jogador 1');
  });

  it('quem entra passa a jogar', () => {
    const jogadores = adicionarJogador({ atual: 'a', lista: [ANA] }, BIA);
    expect(jogadores.lista).toEqual([ANA, BIA]);
    expect(jogadorAtual(jogadores)).toEqual(BIA);
  });

  it('troca de jogador, mas não para um que não existe', () => {
    expect(jogadorAtual(escolherJogador(duas, 'b'))).toEqual(BIA);
    expect(escolherJogador(duas, 'z')).toBe(duas);
  });

  it('muda o apelido sem mudar quem é', () => {
    const [primeira] = renomearJogador(duas, 'a', 'Aninha').lista;
    expect(primeira).toEqual({ id: 'a', apelido: 'Aninha' });
  });

  it('ao remover quem está jogando, passa a vez para o primeiro que ficou', () => {
    expect(removerJogador(duas, 'a')).toEqual({ atual: 'b', lista: [BIA] });
    expect(removerJogador(duas, 'b')).toEqual({ atual: 'a', lista: [ANA] });
  });

  it('não remove o único jogador', () => {
    expect(() => removerJogador({ atual: 'a', lista: [ANA] }, 'a')).toThrow(UltimoJogadorError);
  });
});

describe('apelido', () => {
  it.each([
    ['  Ana   Paula ', 'Ana Paula'],
    ['A\u202Ena\u200B\n', 'Ana'],
    ['Um apelido bem comprido', 'Um apelido bem c'],
    ['🧊'.repeat(20), '🧊'.repeat(16)],
  ])('%j vira %j', (digitado, limpo) => {
    expect(limparApelido(digitado)).toBe(limpo);
  });

  it('não pode ser vazio nem repetido, mesmo com outra caixa', () => {
    expect(problemaNoApelido(duas, '')).toBe('vazio');
    expect(problemaNoApelido(duas, 'BIA')).toBe('repetido');
    expect(problemaNoApelido(duas, 'Caio')).toBeNull();
  });

  it('pode mudar só a caixa do próprio apelido', () => {
    expect(problemaNoApelido(duas, 'BIA', 'b')).toBeNull();
  });
});
