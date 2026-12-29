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

export const IconeSom = (): ReactNode => (
  <Icone desenho="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9.2a4 4 0 0 1 0 5.6M18.2 6.5a7.8 7.8 0 0 1 0 11" />
);

export const IconeMudo = (): ReactNode => (
  <Icone desenho="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5" />
);

export const IconeJogador = (): ReactNode => (
  <Icone desenho="M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM4.5 20.5c.6-3.6 3.5-5.5 7.5-5.5s6.9 1.9 7.5 5.5" />
);

export const IconeEditar = (): ReactNode => (
  <Icone desenho="M4.5 19.5l1-4.5L16 4.5l3.5 3.5L9 18.5zM13.5 7l3.5 3.5" />
);

export const IconeNiveis = (): ReactNode => (
  <Icone desenho="M4.5 4.5h6v6h-6zM13.5 4.5h6v6h-6zM4.5 13.5h6v6h-6zM13.5 13.5h6v6h-6z" />
);

export const IconeTempos = (): ReactNode => (
  <Icone desenho="M12 6.5a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM12 10v3.5l2 1.5M9.5 3.5h5" />
);

export const IconeFechado = (): ReactNode => (
  <Icone desenho="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3" />
);

export const IconeMontado = (): ReactNode => <Icone desenho="M5.5 12.5l4.2 4.2 8.8-9.4" />;

export const IconeAvancar = (): ReactNode => <Icone desenho="M5 12h14M13 6l6 6-6 6" />;
