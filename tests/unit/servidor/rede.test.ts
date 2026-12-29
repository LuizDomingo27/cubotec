import { expect, it } from 'vitest';
import { redeDe } from '../../../servidor/presentation/rede';

it.each([
  ['203.0.113.7', '203.0.113.7'],
  ['2001:db8:12:34:aaaa:bbbb:cccc:1', '2001:db8:12:34'],
  ['2001:db8:12:34::1', '2001:db8:12:34'],
  ['2001:db8::1', '2001:db8:0:0'],
  ['2001:db8:0:0:1::', '2001:db8:0:0'],
  ['::1', '0:0:0:0'],
])('o endereço %s conta para a rede %s', (endereco, rede) => {
  expect(redeDe(endereco)).toBe(rede);
});
