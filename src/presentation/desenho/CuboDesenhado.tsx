import { useId, useMemo, type ReactNode } from 'react';
import type { Face } from '../../domain/cubo';
import type { Nivel } from '../../domain/niveis';
import { APARENCIA } from '../cubo3d/aparencia';
import { SIMBOLOS } from '../cubo3d/simbolos';
import { cuboDoDesenho, FACES_A_VISTA, facesAVista, type FaceAVista } from './facesAVista';

const CORPO = '#07090c';
/** Lado do adesivo inteiro, na mesma escala dos símbolos. */
const LADO = 100;
const FOLGA = 7;

/** Leva cada face, desenhada de frente em um quadrado de lado 1, ao lugar dela na perspectiva. */
const LUGAR_DA_FACE: Readonly<Record<FaceAVista, string>> = {
  cima: 'matrix(86.6 50 -86.6 50 86.6 0)',
  frente: 'matrix(86.6 50 0 100 0 50)',
  direita: 'matrix(86.6 -50 0 100 86.6 100)',
};

interface Propriedades {
  readonly nivel: Nivel;
  /** Montado, ou embaralhado com a dificuldade do nível. */
  readonly montado: boolean;
  /** Em um desenho pequeno, os símbolos viram sujeira: ficam só as cores. */
  readonly comSimbolos?: boolean;
}

/** O cubo de um nível em um desenho leve, sem abrir o 3D. */
export function CuboDesenhado({ nivel, montado, comSimbolos = false }: Propriedades): ReactNode {
  const id = useId();
  const faces = useMemo(() => facesAVista(cuboDoDesenho(nivel, montado)), [nivel, montado]);
  const { tamanho, colecao } = nivel;
  const escala = 1 / (tamanho * LADO);
  const usados = new Set(FACES_A_VISTA.flatMap((face) => faces[face]));
  return (
    <svg className="cubo-desenhado" viewBox="-6 -6 185.2 212" aria-hidden="true">
      <defs>
        {[...usados].map((face) => (
          <Adesivo
            key={face}
            id={`${id}${face}`}
            simbolo={SIMBOLOS[colecao.tecnologias[face]]}
            comSimbolos={comSimbolos}
          />
        ))}
      </defs>
      <path
        d="M86.6 0 173.2 50V150L86.6 200 0 150V50z"
        fill={CORPO}
        stroke={CORPO}
        strokeWidth="10"
        strokeLinejoin="round"
      />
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
      {/* A luz vem de cima e da esquerda. */}
      <path d="M86.6 100 173.2 50V150L86.6 200z" fill="#000" opacity="0.22" />
      <path d="M0 50 86.6 100V200L0 150z" fill="#000" opacity="0.07" />
    </svg>
  );
}

interface PropriedadesDoAdesivo {
  readonly id: string;
  readonly simbolo: (typeof SIMBOLOS)[keyof typeof SIMBOLOS];
  readonly comSimbolos: boolean;
}

function Adesivo({ id, simbolo, comSimbolos }: PropriedadesDoAdesivo) {
  const { cor, tracos, pontos = [] } = simbolo;
  const lado = LADO - 2 * FOLGA;
  return (
    <g id={id}>
      <rect x={FOLGA} y={FOLGA} width={lado} height={lado} rx="12" fill={cor} />
      {comSimbolos && (
        // O símbolo deixa lugar para o nome embaixo. Aqui não há nome: ele desce para o meio.
        <g transform="translate(8 14.5) scale(0.84)" fill={APARENCIA.tinta}>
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
