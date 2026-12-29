import { useId, useMemo, type ReactNode } from 'react';
import { criarCubo, type Face } from '../../domain/cubo';
import type { Nivel } from '../../domain/niveis';
import type { Tema } from '../../domain/temas';
import { APARENCIA } from '../cubo3d/aparencia';
import { SIMBOLOS, type Simbolo } from '../cubo3d/simbolos';
import { embaralhadoDoNivel, FACES_A_VISTA, facesAVista, type FaceAVista } from './facesAVista';

const CORPO = '#07090c';
/** Lado do adesivo inteiro, na mesma escala dos símbolos. */
const LADO = 100;
const FOLGA = 7;
const CANTO = 12;
/** O símbolo deixa lugar para o nome embaixo. Aqui não há nome: ele encolhe e desce para o meio. */
const LUGAR_DO_SIMBOLO = 'translate(8 14.5) scale(0.84)';

/** O contorno do cubo, com arestas de 100, e uma folga em volta para a borda arredondada. */
const QUADRO = '-6 -6 185.2 212';
const CONTORNO = 'M86.6 0 173.2 50V150L86.6 200 0 150V50z';
const BORDA = 10;
/** A luz vem de cima e da esquerda: a face da direita é a mais escura. */
const SOMBRAS = [
  { face: 'M86.6 100 173.2 50V150L86.6 200z', forca: 0.22 },
  { face: 'M0 50 86.6 100V200L0 150z', forca: 0.07 },
] as const;

/** Leva cada face, desenhada de frente em um quadrado de lado 1, ao lugar dela na perspectiva. */
const LUGAR_DA_FACE: Readonly<Record<FaceAVista, string>> = {
  cima: 'matrix(86.6 50 -86.6 50 86.6 0)',
  frente: 'matrix(86.6 50 0 100 0 50)',
  direita: 'matrix(86.6 -50 0 100 86.6 100)',
};

interface Propriedades {
  readonly nivel: Nivel;
  readonly tema: Tema;
  readonly montado: boolean;
  /** Em um desenho pequeno, os símbolos viram sujeira: ficam só as cores. */
  readonly comSimbolos?: boolean;
}

/** O cubo de um nível em um desenho leve, sem abrir o 3D. */
export function CuboDesenhado(propriedades: Propriedades): ReactNode {
  const { nivel, tema, montado, comSimbolos = false } = propriedades;
  const id = useId();
  const faces = useMemo(
    () => facesAVista(montado ? criarCubo(nivel.tamanho) : embaralhadoDoNivel(nivel)),
    [nivel, montado],
  );
  const { tamanho } = nivel;
  const escala = 1 / (tamanho * LADO);
  const usados = new Set(FACES_A_VISTA.flatMap((face) => faces[face]));
  return (
    <svg className="cubo-desenhado" viewBox={QUADRO} aria-hidden="true">
      <defs>
        {[...usados].map((face) => (
          <Adesivo
            key={face}
            id={`${id}${face}`}
            simbolo={SIMBOLOS[tema.tecnologias[face]]}
            comSimbolos={comSimbolos}
          />
        ))}
      </defs>
      <path d={CONTORNO} fill={CORPO} stroke={CORPO} strokeWidth={BORDA} strokeLinejoin="round" />
      {FACES_A_VISTA.map((face) => (
        <g key={face} transform={`${LUGAR_DA_FACE[face]} scale(${escala})`}>
          {faces[face].map((adesivo: Face, indice) => (
            <use
              key={indice}
              href={`#${id}${adesivo}`}
              x={(indice % tamanho) * LADO}
              y={Math.floor(indice / tamanho) * LADO}
            />
          ))}
        </g>
      ))}
      {SOMBRAS.map(({ face, forca }) => (
        <path key={face} d={face} opacity={forca} />
      ))}
    </svg>
  );
}

interface PropriedadesDoAdesivo {
  readonly id: string;
  readonly simbolo: Simbolo;
  readonly comSimbolos: boolean;
}

function Adesivo({ id, simbolo, comSimbolos }: PropriedadesDoAdesivo) {
  const { cor, tracos, pontos = [] } = simbolo;
  const lado = LADO - 2 * FOLGA;
  return (
    <g id={id}>
      <rect x={FOLGA} y={FOLGA} width={lado} height={lado} rx={CANTO} fill={cor} />
      {comSimbolos && (
        <g transform={LUGAR_DO_SIMBOLO} fill={APARENCIA.tinta}>
          <path
            d={tracos}
            fill="none"
            stroke={APARENCIA.tinta}
            strokeWidth={APARENCIA.traco}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {pontos.map(([x, y, raio]) => (
            <circle key={`${x} ${y}`} cx={x} cy={y} r={raio} />
          ))}
        </g>
      )}
    </g>
  );
}
