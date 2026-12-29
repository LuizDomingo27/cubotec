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

export const IconeDesfazer = () => <Icone desenho="M9 5 4 10l5 5M4 10h10a5.5 5.5 0 0 1 0 11h-3" />;

export const IconeEmbaralhar = () => (
  <Icone desenho="M3 7h3.5c5 0 5.500 10 10.500 10H21M3 17h3.500c1.800 0 3-1.300 4-3M13.500 9.500c.9-1.500 1.900-2.500 3.500-2.500h4M18 4l3 3-3 3M18 14l3 3-3 3" />
);
