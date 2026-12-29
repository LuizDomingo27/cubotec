import { describe, expect, it } from 'vitest';
import { apelidoOfensivo } from '../../../servidor/domain/apelidos';

describe('apelidos do ranking', () => {
  it.each([
    ...['Luiz', 'Jogador 1', 'Bia', 'Cubotec', 'Curió', 'Computador', 'Paula', 'Escuta aí'],
    ...['João Pinto', 'Corporação', 'Nigéria'],
  ])('deixa passar "%s"', (apelido) => {
    expect(apelidoOfensivo(apelido)).toBe(false);
  });

  it.each([
    'merda',
    'MERDA',
    'que merda!',
    'Mérda',
    'm3rd4',
    'm.e.r.d.a',
    'meeerdaa',
    'xmerdax',
    'porra',
  ])('barra "%s", mesmo disfarçado', (apelido) => {
    expect(apelidoOfensivo(apelido)).toBe(true);
  });

  it('barra palavra curta só quando ela está sozinha', () => {
    expect(apelidoOfensivo('cu')).toBe(true);
    expect(apelidoOfensivo('seu cu')).toBe(true);
    expect(apelidoOfensivo('Cuca')).toBe(false);
  });

  it.each(['www.site.com', 'http://x.io', 'joga.net'])('barra o endereço "%s"', (apelido) => {
    expect(apelidoOfensivo(apelido)).toBe(true);
  });
});
