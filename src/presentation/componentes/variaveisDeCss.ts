import type { CSSProperties } from 'react';

/** Passa valores para o CSS. O tipo do React não aceita variáveis de CSS direto no `style`. */
export function variaveisDeCss(
  variaveis: Readonly<Record<`--${string}`, string | number>>,
): CSSProperties {
  return variaveis;
}
