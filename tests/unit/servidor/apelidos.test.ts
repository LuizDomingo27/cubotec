import { describe, expect, it } from 'vitest';
import { apelidoInvisivel, apelidoOfensivo } from '../../../servidor/domain/apelidos';

describe('apelidos do ranking', () => {
  it.each([
    ...['Luiz', 'Jogador 1', 'Bia', 'Cubotec', 'Curió', 'Computador', 'Paula', 'Escuta aí'],
    ...['João Pinto', 'Corporação', 'Nigéria', 'Aviador', 'Homer Davi', 'Yoshito', 'Pau'],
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
    'puta1',
    'fdp10',
    '1cu',
    'viado',
    'pqp',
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

it.each(['\u3164', '\u2800\u2800', '\u115F \u1160'])(
  'percebe que o apelido %j não aparece na tela',
  (apelido) => {
    expect(apelidoInvisivel(apelido)).toBe(true);
  },
);

it.each(['Bia', '李', '7', '★', '🧊', '👩‍💻', 'ㅎㅎ'])('o apelido %s aparece na tela', (apelido) => {
  expect(apelidoInvisivel(apelido)).toBe(false);
});
