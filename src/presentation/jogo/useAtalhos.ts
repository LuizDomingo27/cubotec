import { useEffect } from 'react';
import type { Face } from '../../domain/cubo';
import type { ControleDaPartida } from './controleDaPartida';

const FACE_DA_TECLA: Readonly<Partial<Record<string, Face>>> = {
  c: 'cima',
  b: 'baixo',
  e: 'esquerda',
  d: 'direita',
  f: 'frente',
  t: 'tras',
};

/** Pixels por segundo: cada toque na seta vira o cubo perto de 45 graus. */
const EMPURRAO = 440;
const EMPURRAO_DA_TECLA: Readonly<Partial<Record<string, readonly [x: number, y: number]>>> = {
  arrowleft: [-EMPURRAO, 0],
  arrowright: [EMPURRAO, 0],
  arrowup: [0, -EMPURRAO],
  arrowdown: [0, EMPURRAO],
};

/** O número antes da letra diz qual camada girar: 1 é a de fora. */
function lerProfundidade(tecla: string): number {
  return /^[1-5]$/.test(tecla) ? Number(tecla) - 1 : 0;
}

export function useAtalhos(controle: ControleDaPartida): void {
  useEffect(() => {
    let profundidade = 0;
    const aoTeclar = (evento: KeyboardEvent) => {
      if (evento.ctrlKey || evento.metaKey || evento.altKey || evento.repeat) return;
      const tecla = evento.key.toLowerCase();
      const face = FACE_DA_TECLA[tecla];
      if (face) controle.girarFace(face, evento.shiftKey ? -1 : 1, profundidade);
      // O Shift sozinho não gasta o número: ele vem entre o número e a letra.
      if (tecla !== 'shift') profundidade = lerProfundidade(tecla);
      const empurrao = EMPURRAO_DA_TECLA[tecla];
      if (empurrao) controle.empurrar(...empurrao);
    };
    addEventListener('keydown', aoTeclar);
    return () => removeEventListener('keydown', aoTeclar);
  }, [controle]);
}
