import type { ReactNode } from 'react';
import { TEXTOS } from '../textos';
import { IconeVoltar } from './Icones';

interface Propriedades {
  readonly titulo: string;
  readonly volta: string;
}

export function TopoComVolta({ titulo, volta }: Propriedades): ReactNode {
  return (
    <header className="topo">
      <a className="voltar" href={volta}>
        <IconeVoltar />
        {TEXTOS.partida.voltar}
      </a>
      <h1 className="marca">{titulo}</h1>
    </header>
  );
}
