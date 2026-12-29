import type { ReactNode } from 'react';

interface PropriedadesDoIcone {
  readonly desenho: string;
}

function Icone({ desenho }: PropriedadesDoIcone) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" className="icone">
      <path d={desenho} />
    </svg>
  );
}

export const IconeDesfazer = (): ReactNode => (
  <Icone desenho="M9 5 4 10l5 5M4 10h10a5.5 5.5 0 0 1 0 11h-3" />
);

export const IconeVoltar = (): ReactNode => <Icone desenho="M15 5l-7 7 7 7" />;

export const IconePausar = (): ReactNode => <Icone desenho="M8.5 5.5v13M15.5 5.5v13" />;

export const IconeContinuar = (): ReactNode => <Icone desenho="M8 5.5v13l10.5-6.5z" />;

export const IconeDica = (): ReactNode => (
  <Icone desenho="M9 17.5h6M10 21h4M9 17.5c0-2.5-3-3.8-3-7.5a6 6 0 0 1 12 0c0 3.7-3 5-3 7.5" />
);

export const IconeEmbaralhar = (): ReactNode => (
  <Icone desenho="M3 7h3.5c5 0 5.5 10 10.5 10H21M3 17h3.5c1.8 0 3-1.3 4-3M13.5 9.5c.9-1.5 1.9-2.5 3.5-2.5h4M18 4l3 3-3 3M18 14l3 3-3 3" />
);
