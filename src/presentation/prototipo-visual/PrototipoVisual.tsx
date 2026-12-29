import { useEffect, useState, type ComponentType } from 'react';
import { VisualClaro } from './VisualClaro';
import { VisualColorido } from './VisualColorido';
import { VisualEscuro } from './VisualEscuro';

interface Visual {
  readonly chave: string;
  readonly nome: string;
  readonly Tela: ComponentType;
}

const ESCURO: Visual = { chave: 'escuro', nome: 'Escuro', Tela: VisualEscuro };
const VISUAIS: readonly Visual[] = [
  ESCURO,
  { chave: 'claro', nome: 'Claro', Tela: VisualClaro },
  { chave: 'colorido', nome: 'Colorido', Tela: VisualColorido },
];

export function PrototipoVisual() {
  const [atual, setAtual] = useState(lerVisualDoEndereco);
  const indice = VISUAIS.indexOf(atual);

  useEffect(() => {
    const endereco = new URL(location.href);
    endereco.searchParams.set('visual', atual.chave);
    history.replaceState(null, '', endereco);
  }, [atual]);

  useEffect(() => {
    const aoTeclar = (evento: KeyboardEvent) => {
      if (evento.key === 'ArrowRight') setAtual(vizinho(indice, 1));
      if (evento.key === 'ArrowLeft') setAtual(vizinho(indice, -1));
    };
    addEventListener('keydown', aoTeclar);
    return () => removeEventListener('keydown', aoTeclar);
  }, [indice]);

  return (
    <div className="prototipo">
      <atual.Tela key={atual.chave} />
      <nav className="trocador" aria-label="Trocar o visual do protótipo">
        <button
          type="button"
          aria-label="Visual anterior"
          onClick={() => setAtual(vizinho(indice, -1))}
        >
          ‹
        </button>
        <span aria-live="polite">
          {indice + 1} de {VISUAIS.length}: <strong>{atual.nome}</strong>
        </span>
        <button
          type="button"
          aria-label="Próximo visual"
          onClick={() => setAtual(vizinho(indice, 1))}
        >
          ›
        </button>
      </nav>
    </div>
  );
}

function lerVisualDoEndereco(): Visual {
  const pedido = new URLSearchParams(location.search).get('visual');
  return VISUAIS.find((visual) => visual.chave === pedido) ?? ESCURO;
}

function vizinho(indice: number, passo: 1 | -1): Visual {
  return VISUAIS[(indice + passo + VISUAIS.length) % VISUAIS.length] ?? ESCURO;
}
