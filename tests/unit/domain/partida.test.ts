import { describe, expect, it } from 'vitest';
import { estaMontado, giroContrario, type Giro } from '../../../src/domain/cubo';
import {
  comecarGiro,
  continuar,
  criarPartida,
  criarPartidaCom,
  desfazer,
  pausar,
  pedirDica,
  registrarGiro,
  soltarSemGirar,
  tempoDaPartida,
  type Partida,
} from '../../../src/domain/partida';
import { nivelDoTamanho } from '../../apoio/niveis';

const ERRADO: Giro = { eixo: 'z', camada: 1, quartos: 1 };

describe('partida', () => {
  it('começa embaralhada, com o tempo parado em zero', () => {
    const partida = novaPartida(3);
    expect(partida.fase).toBe('pronta');
    expect(partida.embaralhamento).toHaveLength(3);
    expect(estaMontado(partida.cubo)).toBe(false);
    expect(tempoDaPartida(partida, 9_000)).toBe(0);
  });

  it('começa também de um embaralhamento que já veio pronto', () => {
    const partida = criarPartidaCom(nivelDoTamanho(2), [ERRADO]);
    expect(partida).toMatchObject({ fase: 'pronta', embaralhamento: [ERRADO], giros: [] });
    expect(registrarGiro(partida, giroContrario(ERRADO), 0).fase).toBe('montada');
  });

  it('conta o tempo a partir do começo do primeiro giro', () => {
    const partida = comecarGiro(novaPartida(3), 1_000);
    expect(tempoDaPartida(partida, 3_500)).toBe(2_500);
  });

  it('volta o tempo a zero se foi só um esbarrão na camada', () => {
    const partida = soltarSemGirar(comecarGiro(novaPartida(3), 1_000), 1_900);
    expect(partida.fase).toBe('pronta');
    expect(tempoDaPartida(partida, 9_000)).toBe(0);
  });

  it('não zera o tempo de quem segurou a camada para estudar o cubo', () => {
    const partida = soltarSemGirar(comecarGiro(novaPartida(3), 1_000), 31_000);
    expect(partida.fase).toBe('jogando');
    expect(tempoDaPartida(partida, 32_000)).toBe(31_000);
  });

  it('não zera o tempo de quem girou, desfez e soltou uma camada no lugar', () => {
    const girada = registrarGiro(comecarGiro(novaPartida(3), 1_000), ERRADO, 2_000);
    const desfeita = desfazer(girada)?.partida;
    const solta = desfeita && soltarSemGirar(comecarGiro(desfeita, 3_000), 3_100);
    expect(solta?.fase).toBe('jogando');
    expect(solta && tempoDaPartida(solta, 5_000)).toBe(4_000);
  });

  it('termina com o tempo congelado quando o cubo fica montado', () => {
    const partida = resolver(novaPartida(2), 1_000);
    expect(partida.fase).toBe('montada');
    expect(tempoDaPartida(partida, 99_000)).toBe(2_000);
  });

  it('desfaz o último giro e devolve o giro que o cubo precisa fazer', () => {
    const antes = comecarGiro(novaPartida(3), 0);
    const volta = desfazer(registrarGiro(antes, ERRADO, 500));
    expect(volta?.giro).toEqual(giroContrario(ERRADO));
    expect(volta?.partida.cubo).toEqual(antes.cubo);
    expect(volta?.partida.giros).toHaveLength(0);
  });

  it('não desfaz o embaralhamento, nem o cubo montado', () => {
    expect(desfazer(novaPartida(3))).toBeNull();
    expect(desfazer(resolver(novaPartida(1), 0))).toBeNull();
  });

  it('não conta o tempo da pausa', () => {
    const pausada = pausar(comecarGiro(novaPartida(3), 1_000), 3_000);
    expect(pausada.fase).toBe('pausada');
    expect(tempoDaPartida(pausada, 50_000)).toBe(2_000);
    expect(tempoDaPartida(continuar(pausada, 60_000), 61_000)).toBe(3_000);
  });

  it('só pausa a partida em andamento', () => {
    const pronta = novaPartida(3);
    const montada = resolver(novaPartida(1), 0);
    expect(pausar(pronta, 100)).toBe(pronta);
    expect(pausar(montada, 100)).toBe(montada);
    expect(continuar(pronta, 100)).toBe(pronta);
  });

  it('recusa giro com a partida pausada ou terminada', () => {
    const pausada = pausar(comecarGiro(novaPartida(3), 0), 100);
    expect(() => registrarGiro(pausada, ERRADO, 200)).toThrow('pausada');
    expect(() => registrarGiro(resolver(novaPartida(1), 0), ERRADO, 200)).toThrow('montada');
  });

  it('marca a partida que usou dica, mesmo depois de montada', () => {
    const comDica = pedirDica(novaPartida(1));
    expect(comDica?.partida.usouDica).toBe(true);
    expect(comDica && registrarGiro(comDica.partida, comDica.giro, 100).fase).toBe('montada');
    expect(comDica && registrarGiro(comDica.partida, comDica.giro, 100).usouDica).toBe(true);
  });

  it('não dá dica na pausa nem no cubo montado', () => {
    expect(pedirDica(pausar(comecarGiro(novaPartida(3), 0), 100))).toBeNull();
    expect(pedirDica(resolver(novaPartida(1), 0))).toBeNull();
  });
});

/** O sorteio sempre em zero alterna um quarto de volta em x e em y, na camada 0. */
function novaPartida(giros: number): Partida {
  return criarPartida({ ...nivelDoTamanho(2), giros }, () => 0);
}

/** Volta os giros do embaralhamento, um por segundo. */
function resolver(partida: Partida, inicio: number): Partida {
  return partida.embaralhamento
    .toReversed()
    .reduce(
      (atual, giro, i) => registrarGiro(atual, giroContrario(giro), inicio + (i + 1) * 1_000),
      comecarGiro(partida, inicio),
    );
}
