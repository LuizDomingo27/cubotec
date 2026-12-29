import {
  EIXOS,
  estaMontado,
  girar,
  giroContrario,
  QUARTOS,
  reduzirQuartos,
  type Cubo,
  type Giro,
} from './cubo';

/**
 * O próximo giro certo, ou nulo se o cubo já está montado. `feitos` são todos os
 * giros desde o cubo montado: os do embaralhamento e, depois, os do jogador.
 *
 * Volta pelo caminho conhecido em vez de procurar a solução mais curta: a busca é
 * inviável do 3×3 em diante, e este caminho sempre termina no cubo montado.
 */
export function proximoGiroCerto(cubo: Cubo, feitos: readonly Giro[]): Giro | null {
  if (estaMontado(cubo)) return null;
  const direto = girosPossiveis(cubo.tamanho).find((giro) => estaMontado(girar(cubo, giro)));
  if (direto) return direto;
  const ultimo = encurtar(feitos).at(-1);
  return ultimo ? giroContrario(ultimo) : null;
}

function girosPossiveis(tamanho: number): Giro[] {
  return EIXOS.flatMap((eixo) =>
    Array.from({ length: tamanho }).flatMap((_, camada) =>
      QUARTOS.map((quartos) => ({ eixo, camada, quartos })),
    ),
  );
}

/**
 * Junta os giros da mesma camada que só têm giros do mesmo eixo entre eles. Não sobra
 * nenhum quando os últimos só desfazem os primeiros.
 */
export function encurtar(giros: readonly Giro[]): Giro[] {
  const curtos: Giro[] = [];
  for (const giro of giros) {
    const indice = curtos.findLastIndex(
      ({ eixo, camada }) => eixo !== giro.eixo || camada === giro.camada,
    );
    const anterior = curtos[indice];
    if (anterior?.eixo !== giro.eixo) {
      curtos.push(giro);
      continue;
    }
    const junto = somar(anterior, giro);
    curtos.splice(indice, 1, ...(junto ? [junto] : []));
  }
  return curtos;
}

function somar(a: Giro, b: Giro): Giro | null {
  const quartos = reduzirQuartos(a.quartos + b.quartos);
  return quartos && { ...a, quartos };
}
